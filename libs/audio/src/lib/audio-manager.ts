import { Injectable, OnDestroy, inject, isDevMode } from '@angular/core';
import { AudioType, AUDIO_LIST, BACKGROUND_MUSIC_AUDIO_TYPES } from './audio-data';
import { MINIMUM_MATCH_COUNT } from '@rikkle/engine';
import { AudioEngineService, AudioTrackDefinition } from '@web-games/shared';

const RIKKLE_AUDIO_TRACKS: AudioTrackDefinition[] = AUDIO_LIST.map((info) => ({
  id: info.audioType,
  url: info.url,
  channel: BACKGROUND_MUSIC_AUDIO_TYPES.has(info.audioType) ? 'music' : 'sfx',
}));

const LEVEL_COMPLETE_TRACKS: AudioType[] = [
  AudioType.LEVEL_END_1,
  AudioType.LEVEL_END_2,
  AudioType.LEVEL_END_3,
  AudioType.LEVEL_END_4,
  AudioType.LEVEL_END_5,
  AudioType.LEVEL_END_6,
  AudioType.LEVEL_END_7,
];

const LEVEL_START_TRACKS: AudioType[] = [
  AudioType.LEVEL_START_1,
  AudioType.LEVEL_START_2,
  AudioType.LEVEL_START_3,
  AudioType.LEVEL_START_4,
  AudioType.LEVEL_START_5,
];

@Injectable({
  providedIn: 'root',
})
export class AudioManagerService implements OnDestroy {
  private readonly engine = inject(AudioEngineService);
  private _currentLevelCompleteInx = 0;

  constructor() {
    this.engine.registerTracks(RIKKLE_AUDIO_TRACKS);
  }

  public GetGameVolume(): number {
    return this.engine.getSfxVolume();
  }

  public SetGameVolume(vol: number): void {
    this.engine.setSfxVolume(vol);
  }

  public GetMusicVolume(): number {
    return this.engine.getMusicVolume();
  }

  public SetMusicVolume(vol: number): void {
    this.engine.setMusicVolume(vol);
  }

  public PlayLevelComplete(initialLevel = false): void {
    this._currentLevelCompleteInx = initialLevel ? 2 : Math.floor(Math.random() * LEVEL_COMPLETE_TRACKS.length) + 1;

    if (isDevMode()) {
      console.info('Level Complete Sound Index: ', this._currentLevelCompleteInx);
    }

    const track = LEVEL_COMPLETE_TRACKS[this._currentLevelCompleteInx - 1];
    if (track) {
      this.PlayAudio(track);
    }
  }

  public StopLevelComplete(): void {
    const track = LEVEL_COMPLETE_TRACKS[this._currentLevelCompleteInx - 1];
    if (track) {
      this.StopAudio(track);
    }
  }

  public PlayLevelStart(): void {
    const idx = Math.floor(Math.random() * LEVEL_START_TRACKS.length);
    this.PlayAudio(LEVEL_START_TRACKS[idx]);
  }

  public SetMinNote(): void {
    this.engine.resetNoteScale();
  }

  public PlayAudio(audioType: AudioType, useNote = false, loop = false, startOffset = 0): void {
    const playbackRate = useNote ? this.engine.nextNoteRate() : 1;
    this.engine.play(audioType, { playbackRate, loop, startOffset });
  }

  public PlayLongMatch(matchLength: number): void {
    this.SetMinNote();
    for (let i = 0; i < matchLength - MINIMUM_MATCH_COUNT; i++) {
      this.engine.nextNoteRate();
    }
    this.PlayAudio(AudioType.MATCH_LONG, true);
  }

  public PlaySpeedBonus(points?: number): void {
    void points;
    this.PlayAudio(AudioType.SPEED_BONUS, false);
  }

  public PlayComboBonus(pieceCount?: number): void {
    void pieceCount;
    this.PlayAudio(AudioType.COMBO_BONUS, false);
  }

  public PlayPerfectMatch(): void {
    this.PlayAudio(AudioType.PERFECT_MATCH);
  }

  public StopAudio(audioType: AudioType): void {
    this.engine.stop(audioType);
  }

  ngOnDestroy(): void {
    this.engine.stopAll();
  }
}
