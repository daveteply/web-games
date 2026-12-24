import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideTransloco } from '@jsverse/transloco';
import { STORAGE_HIGH_SCORES } from '@rikkle/engine';
import {
  DEFAULT_LANGUAGE,
  STORAGE_KEY_LANGUAGE,
  SupportedLanguage,
  provideAnalytics,
  provideHaptics,
  provideHighScores,
  provideLanguage,
  provideStorage,
} from '@rikkle/shared';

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
    provideHaptics({ storageKey: 'rikkle_haptics_enabled' }),
    provideHighScores({ storageKey: STORAGE_HIGH_SCORES }),
    provideLanguage({
      supportedLanguages: RIKKLE_SUPPORTED_LANGUAGES,
      defaultLanguage: DEFAULT_LANGUAGE,
      storageKey: STORAGE_KEY_LANGUAGE,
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
