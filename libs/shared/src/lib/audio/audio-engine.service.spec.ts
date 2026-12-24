import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppVisibilityService } from '../services/app-visibility';
import { StorageService } from '../services/storage/storage.service';
import { AudioEngineService, provideAudioEngine } from './audio-engine.service';

describe('AudioEngineService', () => {
  let mockStorage: StorageService;

  beforeEach(() => {
    mockStorage = {
      getItem: vi.fn().mockReturnValue(null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    } as unknown as StorageService;
  });

  it('should initialize volumes from config defaults and clamp updates', () => {
    TestBed.configureTestingModule({
      providers: [
        AppVisibilityService,
        { provide: StorageService, useValue: mockStorage },
        provideAudioEngine({
          sfxVolumeKey: 'Game2.SfxVol',
          musicVolumeKey: 'Game2.MusicVol',
          defaultSfxVolume: 0.7,
          defaultMusicVolume: 0.4,
        }),
      ],
    });

    const engine = TestBed.inject(AudioEngineService);
    expect(engine.getSfxVolume()).toBe(0.7);
    expect(engine.getMusicVolume()).toBe(0.4);

    engine.setSfxVolume(1.5);
    expect(engine.getSfxVolume()).toBe(1.0);
    expect(mockStorage.setItem).toHaveBeenCalledWith('Game2.SfxVol', 1.0);

    engine.setMusicVolume(-0.3);
    expect(engine.getMusicVolume()).toBe(0);
    expect(mockStorage.setItem).toHaveBeenCalledWith('Game2.MusicVol', 0);
  });

  it('should escalate and reset musical playback rates across semitones', () => {
    TestBed.configureTestingModule({
      providers: [
        AppVisibilityService,
        { provide: StorageService, useValue: mockStorage },
        provideAudioEngine({ noteMin: 60, noteMax: 62 }),
      ],
    });

    const engine = TestBed.inject(AudioEngineService);
    const rate1 = engine.nextNoteRate(); // note 61
    const rate2 = engine.nextNoteRate(); // note 62
    const rateWrap = engine.nextNoteRate(); // wraps to 60 -> 1.0

    expect(rate2).toBeGreaterThan(rate1);
    expect(rateWrap).toBeCloseTo(1.0, 5);

    engine.resetNoteScale();
    expect(engine.nextNoteRate()).toBeCloseTo(rate1, 5);
  });
});
