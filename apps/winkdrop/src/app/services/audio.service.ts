import { Injectable, inject } from '@angular/core';
import { AudioEngineService } from '@web-games/shared';
import { AudioType, WINKDROP_AUDIO_TRACKS } from './audio-data';

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  private readonly audioEngine = inject(AudioEngineService);

  constructor() {
    this.audioEngine.registerTracks(WINKDROP_AUDIO_TRACKS);
  }

  public SetMinNote(): void {
    this.audioEngine.resetNoteScale();
  }

  public PlayAudio(audioType: AudioType, useNote = false): void {
    const playbackRate = useNote ? this.audioEngine.nextNoteRate() : 1;
    this.audioEngine.play(audioType, { playbackRate });
  }
}
