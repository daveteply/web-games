import { InjectionToken, Provider } from '@angular/core';

export interface SupportedLanguage {
  code: string;
  label: string; // Native name (endonym), e.g. English, Español, Deutsch, Français, 日本語
  fontAsset?: string;
  localeId: string;
}

export interface LanguageConfig {
  supportedLanguages: SupportedLanguage[];
  defaultLanguage?: string;
  storageKey?: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', label: 'English', localeId: 'en-US' },
  { code: 'es', label: 'Español', localeId: 'es-ES' },
  { code: 'de', label: 'Deutsch', localeId: 'de-DE' },
  { code: 'fr', label: 'Français', localeId: 'fr-FR' },
  { code: 'ja', label: '日本語', localeId: 'ja-JP' },
];

export const DEFAULT_LANGUAGE = 'en';
export const STORAGE_KEY_LANGUAGE = 'Settings.Language';

export const LANGUAGE_CONFIG = new InjectionToken<LanguageConfig>('LANGUAGE_CONFIG', {
  factory: () => ({
    supportedLanguages: SUPPORTED_LANGUAGES,
    defaultLanguage: DEFAULT_LANGUAGE,
    storageKey: STORAGE_KEY_LANGUAGE,
  }),
});

export function provideLanguage(config: LanguageConfig): Provider {
  return { provide: LANGUAGE_CONFIG, useValue: config };
}
