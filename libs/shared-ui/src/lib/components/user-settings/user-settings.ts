import { Component, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  AnalyticsEventType,
  AnalyticsManagerService,
  AudioEngineService,
  HapticsManagerService,
  HighScoreManagerService,
  LanguageService,
  StorageService,
} from '@web-games/shared';
import { APP_SHELL_CONFIG, USER_SETTINGS_HOOKS } from '../../config/app-shell.config';

@Component({
  selector: 'wg-user-settings',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatExpansionModule,
    MatTabsModule,
    TranslocoPipe,
  ],
  templateUrl: './user-settings.html',
  styleUrl: './user-settings.scss',
})
export class UserSettings implements OnDestroy {
  public languageService = inject(LanguageService);
  public appShell = inject(APP_SHELL_CONFIG);
  private audioEngine = inject(AudioEngineService);
  private highScoreManager = inject(HighScoreManagerService);
  private storageService = inject(StorageService);
  private hapticsManager = inject(HapticsManagerService);
  private analyticsManager = inject(AnalyticsManagerService);
  private hooks = inject(USER_SETTINGS_HOOKS);
  private dialogRef = inject(MatDialogRef<UserSettings>);

  gameVolume = signal<number>(Math.round(this.audioEngine.getSfxVolume() * 100));
  musicVolume = signal<number>(Math.round(this.audioEngine.getMusicVolume() * 100));
  scoresCleared = signal<boolean>(false);
  confirmClear = signal<boolean>(false);
  confirmFactoryReset = signal<boolean>(false);
  factoryResetCompleted = signal<boolean>(false);
  hintsReset = signal<boolean>(false);
  hintsSkipped = signal<boolean>(false);
  isLocked = signal<boolean>(false);

  private musicPreviewTimeout?: ReturnType<typeof setTimeout>;

  gameIcon = computed(() => (this.gameVolume() === 0 ? 'volume_off' : 'volume_up'));
  musicIcon = computed(() => (this.musicVolume() === 0 ? 'music_off' : 'music_note'));
  isHapticsAvailable = computed(() => this.hapticsManager.isAvailable);
  hapticsEnabled = computed(() => this.hapticsManager.hapticsEnabled);
  hasTutorialControls = computed(() => Boolean(this.hooks.onResetTutorials || this.hooks.onSkipTutorials));

  onSelectLanguage(code: string): void {
    this.languageService.setLanguage(code);
    this.analyticsManager.Log(AnalyticsEventType.SettingsLanguageChanged, { language: code });
  }

  onHapticsChange(enabled: boolean): void {
    this.hapticsManager.HapticsEnabled = enabled;
    this.analyticsManager.Log(AnalyticsEventType.SettingsHapticsChanged, { enabled });
  }

  onGameVolumeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const val = Number(input.value);
    this.gameVolume.set(val);
    this.audioEngine.setSfxVolume(val / 100);
  }

  onGameVolumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const val = Number(input.value);
    this.gameVolume.set(val);
    this.audioEngine.setSfxVolume(val / 100);
    this.hooks.onSfxPreview?.();
    this.analyticsManager.Log(AnalyticsEventType.SettingsGameVolumeChanged, { volume: val });
  }

  onMusicVolumeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const val = Number(input.value);
    this.musicVolume.set(val);
    this.audioEngine.setMusicVolume(val / 100);
  }

  onMusicVolumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const val = Number(input.value);
    this.musicVolume.set(val);
    this.audioEngine.setMusicVolume(val / 100);

    if (this.musicPreviewTimeout) {
      clearTimeout(this.musicPreviewTimeout);
    }
    this.hooks.onStopMusicPreview?.();
    this.hooks.onMusicPreview?.();

    if (this.hooks.onStopMusicPreview) {
      this.musicPreviewTimeout = setTimeout(() => {
        this.hooks.onStopMusicPreview?.();
      }, 2500);
    }

    this.analyticsManager.Log(AnalyticsEventType.SettingsMusicVolumeChanged, { volume: val });
  }

  onPromptClearHighScores(): void {
    this.confirmClear.set(true);
  }

  onConfirmClearHighScores(): void {
    this.highScoreManager.ClearHighScores();
    this.scoresCleared.set(true);
    this.confirmClear.set(false);
    this.analyticsManager.Log(AnalyticsEventType.SettingsClearHighScores);
  }

  onCancelClearHighScores(): void {
    this.confirmClear.set(false);
  }

  onPromptFactoryReset(): void {
    this.confirmFactoryReset.set(!this.confirmFactoryReset());
  }

  onConfirmFactoryReset(): void {
    this.isLocked.set(true);
    this.storageService.clear();
    this.scoresCleared.set(true);
    this.confirmClear.set(false);
    this.confirmFactoryReset.set(false);
    this.factoryResetCompleted.set(true);
    this.analyticsManager.Log(AnalyticsEventType.SettingsFactoryReset);

    setTimeout(() => {
      window.location.reload();
    }, 3000);
  }

  onCancelFactoryReset(): void {
    this.confirmFactoryReset.set(false);
  }

  onResetTutorialHints(): void {
    this.hooks.onResetTutorials?.();
    this.hintsReset.set(true);
    this.hintsSkipped.set(false);
  }

  onSkipTutorialHints(): void {
    this.hooks.onSkipTutorials?.();
    this.hintsSkipped.set(true);
    this.hintsReset.set(false);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    if (this.musicPreviewTimeout) {
      clearTimeout(this.musicPreviewTimeout);
    }
    this.hooks.onStopMusicPreview?.();
  }
}
