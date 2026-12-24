import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  AnalyticsEventType,
  AnalyticsManagerService,
  AudioEngineService,
  HapticsManagerService,
  provideTranslocoTesting,
} from '@web-games/shared';
import { provideAppShell, provideUserSettingsHooks, UserSettingsHooks } from '../../config/app-shell.config';
import { UserSettings } from './user-settings';

describe('UserSettings', () => {
  let component: UserSettings;
  let fixture: ComponentFixture<UserSettings>;
  let hapticsManager: HapticsManagerService;
  let analyticsManager: AnalyticsManagerService;
  let audioEngine: AudioEngineService;
  let mockHooks: Required<UserSettingsHooks>;

  beforeEach(async () => {
    mockHooks = {
      onSfxPreview: vi.fn(),
      onMusicPreview: vi.fn(),
      onStopMusicPreview: vi.fn(),
      onResetTutorials: vi.fn(),
      onSkipTutorials: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UserSettings],
      providers: [
        {
          provide: MatDialogRef,
          useValue: { close: vi.fn() },
        },
        provideAppShell({ appName: 'Rikkle' }),
        provideUserSettingsHooks(mockHooks),
        provideTranslocoTesting(),
      ],
    }).compileComponents();

    analyticsManager = TestBed.inject(AnalyticsManagerService);
    vi.spyOn(analyticsManager, 'Log');
    audioEngine = TestBed.inject(AudioEngineService);

    fixture = TestBed.createComponent(UserSettings);
    component = fixture.componentInstance;
    hapticsManager = TestBed.inject(HapticsManagerService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.hasTutorialControls()).toBe(true);
  });

  it('should hide tutorial controls when no tutorial hooks are provided', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [UserSettings],
      providers: [
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        provideAppShell({ appName: 'Game2' }),
        provideTranslocoTesting(),
      ],
    }).compileComponents();

    const f = TestBed.createComponent(UserSettings);
    f.detectChanges();
    expect(f.componentInstance.hasTutorialControls()).toBe(false);
  });

  it('should toggle haptics setting via hapticsManager and log SettingsHapticsChanged', () => {
    const hapticsSpy = vi.spyOn(hapticsManager, 'HapticsEnabled', 'set');
    component.onHapticsChange(false);
    expect(hapticsSpy).toHaveBeenCalledWith(false);
    expect(analyticsManager.Log).toHaveBeenCalledWith(AnalyticsEventType.SettingsHapticsChanged, { enabled: false });
  });

  it('should render disabled toggle and notice when haptic feedback is not available', () => {
    vi.spyOn(hapticsManager, 'isAvailable', 'get').mockReturnValue(false);
    fixture.detectChanges();

    const noteEl = fixture.nativeElement.querySelector('.haptics-unavailable-note');
    const toggleEl = fixture.nativeElement.querySelector('mat-slide-toggle');

    expect(noteEl).toBeTruthy();
    expect(noteEl.textContent.trim()).toBe('Haptic feedback is not available');
    expect(toggleEl).toBeTruthy();
    expect(component.isHapticsAvailable()).toBe(false);
  });

  it('should update game volume on input without playing preview', () => {
    const setSfxVolumeSpy = vi.spyOn(audioEngine, 'setSfxVolume');

    const fakeEvent = { target: { value: '75' } } as unknown as Event;
    component.onGameVolumeInput(fakeEvent);

    expect(component.gameVolume()).toBe(75);
    expect(setSfxVolumeSpy).toHaveBeenCalledWith(0.75);
    expect(mockHooks.onSfxPreview).not.toHaveBeenCalled();
  });

  it('should invoke sfx preview hook and log SettingsGameVolumeChanged when game volume changes', () => {
    const setSfxVolumeSpy = vi.spyOn(audioEngine, 'setSfxVolume');

    const fakeEvent = { target: { value: '80' } } as unknown as Event;
    component.onGameVolumeChange(fakeEvent);

    expect(component.gameVolume()).toBe(80);
    expect(setSfxVolumeSpy).toHaveBeenCalledWith(0.8);
    expect(mockHooks.onSfxPreview).toHaveBeenCalled();
    expect(analyticsManager.Log).toHaveBeenCalledWith(AnalyticsEventType.SettingsGameVolumeChanged, { volume: 80 });
  });

  it('should update music volume on input without playing preview', () => {
    const setMusicVolumeSpy = vi.spyOn(audioEngine, 'setMusicVolume');

    const fakeEvent = { target: { value: '40' } } as unknown as Event;
    component.onMusicVolumeInput(fakeEvent);

    expect(component.musicVolume()).toBe(40);
    expect(setMusicVolumeSpy).toHaveBeenCalledWith(0.4);
    expect(mockHooks.onMusicPreview).not.toHaveBeenCalled();
  });

  it('should invoke music preview hooks and log SettingsMusicVolumeChanged on music volume change', () => {
    const setMusicVolumeSpy = vi.spyOn(audioEngine, 'setMusicVolume');

    const fakeEvent = { target: { value: '60' } } as unknown as Event;
    component.onMusicVolumeChange(fakeEvent);

    expect(component.musicVolume()).toBe(60);
    expect(setMusicVolumeSpy).toHaveBeenCalledWith(0.6);
    expect(mockHooks.onStopMusicPreview).toHaveBeenCalled();
    expect(mockHooks.onMusicPreview).toHaveBeenCalled();
    expect(analyticsManager.Log).toHaveBeenCalledWith(AnalyticsEventType.SettingsMusicVolumeChanged, { volume: 60 });
  });

  it('should log SettingsClearHighScores on confirm clear high scores', () => {
    component.onConfirmClearHighScores();
    expect(analyticsManager.Log).toHaveBeenCalledWith(AnalyticsEventType.SettingsClearHighScores);
  });

  it('should invoke tutorial reset hook when onResetTutorialHints is called', () => {
    component.onResetTutorialHints();
    expect(mockHooks.onResetTutorials).toHaveBeenCalled();
    expect(component.hintsReset()).toBe(true);
    expect(component.hintsSkipped()).toBe(false);
  });

  it('should switch language and log SettingsLanguageChanged when onSelectLanguage is called', () => {
    const setLangSpy = vi.spyOn(component.languageService, 'setLanguage');
    component.onSelectLanguage('es');
    expect(setLangSpy).toHaveBeenCalledWith('es');
    expect(analyticsManager.Log).toHaveBeenCalledWith(AnalyticsEventType.SettingsLanguageChanged, { language: 'es' });
  });

  it('should invoke tutorial skip hook when onSkipTutorialHints is called', () => {
    component.onSkipTutorialHints();
    expect(mockHooks.onSkipTutorials).toHaveBeenCalled();
    expect(component.hintsSkipped()).toBe(true);
    expect(component.hintsReset()).toBe(false);
  });
});
