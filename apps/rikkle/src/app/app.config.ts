import { ApplicationConfig, inject, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideTransloco } from '@jsverse/transloco';
import { AudioManagerService, AudioType } from '@rikkle/audio';
import { STORAGE_HIGH_SCORES, STORAGE_SETTINGS_GAME_VOLUME, STORAGE_SETTINGS_MUSIC_VOLUME } from '@rikkle/engine';
import { HintsManagerService } from '@rikkle/graphics';
import {
  DEFAULT_LANGUAGE,
  STORAGE_KEY_LANGUAGE,
  SupportedLanguage,
  provideAnalytics,
  provideAudioEngine,
  provideEmoji,
  provideHaptics,
  provideHighScores,
  provideLanguage,
  provideStorage,
} from '@web-games/shared';
import { provideAppShell, provideUserSettingsHooks } from '@web-games/ui';

import { routes } from './app.routes';
import { TranslocoHttpLoader } from './transloco-loader';

const RIKKLE_MIXPANEL_TOKEN = '28b44f3bae1356f754ef458b4ae316c6';

const RIKKLE_SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', label: 'English', fontAsset: 'fonts/typeface/Changa_Regular.json', localeId: 'en-US' },
  { code: 'es', label: 'Español', fontAsset: 'fonts/typeface/Changa_Regular.json', localeId: 'es-ES' },
  { code: 'de', label: 'Deutsch', fontAsset: 'fonts/typeface/Changa_Regular.json', localeId: 'de-DE' },
  { code: 'fr', label: 'Français', fontAsset: 'fonts/typeface/Changa_Regular.json', localeId: 'fr-FR' },
  { code: 'ja', label: '日本語', fontAsset: 'fonts/typeface/NotoSansJP_Regular.json', localeId: 'ja-JP' },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideStorage({ prefix: '' }),
    provideAnalytics({ token: RIKKLE_MIXPANEL_TOKEN }),
    provideAudioEngine({
      sfxVolumeKey: STORAGE_SETTINGS_GAME_VOLUME,
      musicVolumeKey: STORAGE_SETTINGS_MUSIC_VOLUME,
    }),
    provideEmoji({ dataUrl: 'assets/emoji-data.json' }),
    provideHaptics({ storageKey: 'rikkle_haptics_enabled' }),
    provideHighScores({ storageKey: STORAGE_HIGH_SCORES }),
    provideLanguage({
      supportedLanguages: RIKKLE_SUPPORTED_LANGUAGES,
      defaultLanguage: DEFAULT_LANGUAGE,
      storageKey: STORAGE_KEY_LANGUAGE,
    }),
    provideAppShell({
      appName: 'Rikkle',
      appIconUrl: 'icons/android/launchericon-192x192.png',
    }),
    provideUserSettingsHooks(() => {
      const audioManager = inject(AudioManagerService);
      const hintsManager = inject(HintsManagerService);
      return {
        onSfxPreview: () => audioManager.PlayAudio(AudioType.LEVEL_STAT),
        onMusicPreview: () => audioManager.PlayAudio(AudioType.LEVEL_END_7, false, false, 2.0),
        onStopMusicPreview: () => audioManager.StopAudio(AudioType.LEVEL_END_7),
        onResetTutorials: () => hintsManager.ResetAllTutorials(),
        onSkipTutorials: () => hintsManager.SkipAllTutorials(),
      };
    }),
    provideTransloco({
      config: {
        availableLangs: RIKKLE_SUPPORTED_LANGUAGES.map((lang) => lang.code),
        defaultLang: DEFAULT_LANGUAGE,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
  ],
};
