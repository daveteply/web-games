import { InjectionToken, Provider } from '@angular/core';

export interface AppShellConfig {
  /** Human-readable game name used in shared shell dialogs and localized copy (e.g. 'Rikkle'). */
  appName: string;
  /** Icon path displayed in PWA install prompts. */
  appIconUrl?: string;
}

export const DEFAULT_APP_SHELL_CONFIG: AppShellConfig = {
  appName: 'Game',
  appIconUrl: 'icons/android/launchericon-192x192.png',
};

export const APP_SHELL_CONFIG = new InjectionToken<AppShellConfig>('APP_SHELL_CONFIG', {
  factory: () => DEFAULT_APP_SHELL_CONFIG,
});

export function provideAppShell(config: AppShellConfig): Provider {
  return { provide: APP_SHELL_CONFIG, useValue: { ...DEFAULT_APP_SHELL_CONFIG, ...config } };
}

export interface UserSettingsHooks {
  /** Optional SFX preview triggered when the player releases the SFX volume slider. */
  onSfxPreview?: () => void;
  /** Optional music preview triggered when the player releases the music volume slider. */
  onMusicPreview?: () => void;
  /** Optional cleanup hook to stop any active music preview. */
  onStopMusicPreview?: () => void;
  /** Optional tutorial reset handler. When omitted (along with onSkipTutorials), the Tutorial section is hidden. */
  onResetTutorials?: () => void;
  /** Optional tutorial skip handler. */
  onSkipTutorials?: () => void;
}

export const USER_SETTINGS_HOOKS = new InjectionToken<UserSettingsHooks>('USER_SETTINGS_HOOKS', {
  factory: () => ({}),
});

export function provideUserSettingsHooks(hooksOrFactory: UserSettingsHooks | (() => UserSettingsHooks)): Provider {
  if (typeof hooksOrFactory === 'function') {
    return { provide: USER_SETTINGS_HOOKS, useFactory: hooksOrFactory };
  }
  return { provide: USER_SETTINGS_HOOKS, useValue: hooksOrFactory };
}
