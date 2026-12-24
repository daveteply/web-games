import { Injectable, InjectionToken, OnDestroy, Provider, inject, isDevMode } from '@angular/core';
import { Subscription } from 'rxjs';
import { AppVisibilityService } from '../services/app-visibility';
import { StorageService } from '../services/storage/storage.service';

export type AudioChannel = 'sfx' | 'music';

export interface AudioTrackDefinition {
  id: string | number;
  url: string;
  channel: AudioChannel;
}

export interface AudioPlayOptions {
  playbackRate?: number;
  loop?: boolean;
  startOffset?: number;
}

export interface AudioEngineConfig {
  tracks?: AudioTrackDefinition[];
  sfxVolumeKey?: string;
  musicVolumeKey?: string;
  defaultSfxVolume?: number;
  defaultMusicVolume?: number;
  noteMin?: number;
  noteMax?: number;
}

export const DEFAULT_SFX_VOLUME_STORAGE_KEY = 'Settings.GameVolume';
export const DEFAULT_MUSIC_VOLUME_STORAGE_KEY = 'Settings.MusicVolume';

export const AUDIO_ENGINE_CONFIG = new InjectionToken<AudioEngineConfig>('AUDIO_ENGINE_CONFIG', {
  factory: () => ({
    sfxVolumeKey: DEFAULT_SFX_VOLUME_STORAGE_KEY,
    musicVolumeKey: DEFAULT_MUSIC_VOLUME_STORAGE_KEY,
    defaultSfxVolume: 0.5,
    defaultMusicVolume: 0.5,
    noteMin: 48,
    noteMax: 71,
  }),
});

export function provideAudioEngine(config: AudioEngineConfig): Provider {
  return { provide: AUDIO_ENGINE_CONFIG, useValue: config };
}

/**
 * Reusable Web Audio API engine supporting SFX & music gain channels, decoded buffer caching,
 * autoplay gesture unlock, tab-visibility muting, persistent volumes, and musical pitch scaling.
 */
@Injectable({
  providedIn: 'root',
})
export class AudioEngineService implements OnDestroy {
  private readonly appVisibility = inject(AppVisibilityService);
  private readonly storageService = inject(StorageService);
  private readonly config = inject(AUDIO_ENGINE_CONFIG);

  private readonly _noteMin: number;
  private readonly _noteMax: number;
  private _noteNext: number;

  private readonly _sfxVolumeKey: string;
  private readonly _musicVolumeKey: string;

  private _sfxVolume: number;
  private _musicVolume: number;

  private _audioCtx?: AudioContext;
  private _masterGain?: GainNode;
  private _sfxGain?: GainNode;
  private _musicGain?: GainNode;

  private readonly _tracks = new Map<string | number, AudioTrackDefinition>();
  private readonly _bufferCache = new Map<string | number, AudioBuffer>();
  private readonly _activeSources = new Map<string | number, AudioBufferSourceNode>();
  private readonly _visibilitySubscription: Subscription;

  constructor() {
    this._noteMin = this.config.noteMin ?? 48;
    this._noteMax = this.config.noteMax ?? 71;
    this._noteNext = this._noteMin;

    this._sfxVolumeKey = this.config.sfxVolumeKey ?? DEFAULT_SFX_VOLUME_STORAGE_KEY;
    this._musicVolumeKey = this.config.musicVolumeKey ?? DEFAULT_MUSIC_VOLUME_STORAGE_KEY;

    const savedSfx = this.storageService.getItem<number>(this._sfxVolumeKey);
    this._sfxVolume = savedSfx !== null && savedSfx !== undefined ? savedSfx : (this.config.defaultSfxVolume ?? 0.5);

    const savedMusic = this.storageService.getItem<number>(this._musicVolumeKey);
    this._musicVolume =
      savedMusic !== null && savedMusic !== undefined ? savedMusic : (this.config.defaultMusicVolume ?? 0.5);

    if (this.config.tracks?.length) {
      this.registerTracks(this.config.tracks);
    }

    this._visibilitySubscription = this.appVisibility.VisibilityChanged.subscribe((isVisible) => {
      if (this._masterGain && this._audioCtx) {
        this._masterGain.gain.setValueAtTime(isVisible ? 1 : 0, this._audioCtx.currentTime);
      }
    });
  }

  public registerTracks(tracks: AudioTrackDefinition[]): void {
    for (const track of tracks) {
      this._tracks.set(track.id, track);
    }
  }

  public getSfxVolume(): number {
    return this._sfxVolume;
  }

  public setSfxVolume(vol: number): void {
    this._sfxVolume = Math.max(0, Math.min(1, vol));
    this.storageService.setItem(this._sfxVolumeKey, this._sfxVolume);
    if (this._sfxGain && this._audioCtx) {
      this._sfxGain.gain.setValueAtTime(this._sfxVolume, this._audioCtx.currentTime);
    }
  }

  public getMusicVolume(): number {
    return this._musicVolume;
  }

  public setMusicVolume(vol: number): void {
    this._musicVolume = Math.max(0, Math.min(1, vol));
    this.storageService.setItem(this._musicVolumeKey, this._musicVolume);
    if (this._musicGain && this._audioCtx) {
      this._musicGain.gain.setValueAtTime(this._musicVolume, this._audioCtx.currentTime);
    }
  }

  public resetNoteScale(): void {
    this._noteNext = this._noteMin;
  }

  public nextNoteRate(): number {
    this._noteNext++;
    if (this._noteNext > this._noteMax) {
      this._noteNext = this._noteMin;
    }
    return Math.pow(2, (this._noteNext - 60) / 12);
  }

  public play(trackId: string | number, options?: AudioPlayOptions): void {
    const track = this._tracks.get(trackId);
    if (!track) return;

    const ctx = this.initAudioContext();
    if (!ctx) return;

    const playbackRate = options?.playbackRate ?? 1;
    const loop = options?.loop ?? false;
    const startOffset = options?.startOffset ?? 0;

    const cachedBuffer = this._bufferCache.get(trackId);
    if (cachedBuffer) {
      this.playBuffer(ctx, track, cachedBuffer, playbackRate, loop, startOffset);
    } else {
      fetch(track.url)
        .then((res) => res.arrayBuffer())
        .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer))
        .then((audioBuffer) => {
          this._bufferCache.set(trackId, audioBuffer);
          this.playBuffer(ctx, track, audioBuffer, playbackRate, loop, startOffset);
        })
        .catch((err) => {
          if (isDevMode()) {
            console.error(`Failed to load audio ${track.url}:`, err);
          }
        });
    }
  }

  public stop(trackId: string | number): void {
    const active = this._activeSources.get(trackId);
    if (active) {
      try {
        active.stop();
      } catch {
        // no op if already stopped
      }
      this._activeSources.delete(trackId);
    }
  }

  public stopAll(): void {
    this._activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // no op if already stopped
      }
    });
    this._activeSources.clear();
  }

  private initAudioContext(): AudioContext | undefined {
    if (!this._audioCtx && typeof window !== 'undefined') {
      const AudioCtxClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this._audioCtx = new AudioCtxClass();

        this._masterGain = this._audioCtx.createGain();
        this._masterGain.connect(this._audioCtx.destination);

        this._sfxGain = this._audioCtx.createGain();
        this._sfxGain.gain.setValueAtTime(this._sfxVolume, this._audioCtx.currentTime);
        this._sfxGain.connect(this._masterGain);

        this._musicGain = this._audioCtx.createGain();
        this._musicGain.gain.setValueAtTime(this._musicVolume, this._audioCtx.currentTime);
        this._musicGain.connect(this._masterGain);

        this.attachUserGestureResume();
      }
    }
    if (this._audioCtx && this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {
        // Suppress browser autoplay policy warning until initial user interaction
      });
    }
    return this._audioCtx;
  }

  private attachUserGestureResume(): void {
    const resume = () => {
      if (this._audioCtx && this._audioCtx.state === 'suspended') {
        this._audioCtx.resume().catch(() => undefined);
      }
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
      window.removeEventListener('click', resume);
    };
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
    window.addEventListener('click', resume, { once: true });
  }

  private playBuffer(
    ctx: AudioContext,
    track: AudioTrackDefinition,
    buffer: AudioBuffer,
    rate: number,
    loop: boolean,
    startOffset = 0,
  ): void {
    this.stop(track.id);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.loop = loop;

    const targetGain = track.channel === 'music' ? this._musicGain : this._sfxGain;
    if (targetGain) {
      source.connect(targetGain);
    } else if (this._masterGain) {
      source.connect(this._masterGain);
    } else {
      source.connect(ctx.destination);
    }

    source.start(0, startOffset);
    this._activeSources.set(track.id, source);
  }

  ngOnDestroy(): void {
    this._visibilitySubscription.unsubscribe();
    this.stopAll();
    this._audioCtx?.close();
  }
}
