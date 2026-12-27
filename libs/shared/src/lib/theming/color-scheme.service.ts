import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, OnDestroy, Provider, computed, inject, signal } from '@angular/core';

export type ColorSchemePreference = 'system' | 'light' | 'dark';
export type ResolvedColorScheme = 'light' | 'dark';

export interface ColorSchemeConfig {
  /** localStorage key for persisting an explicit 'light' or 'dark' override. */
  storageKey?: string;
  /** Optional <meta name="theme-color"> value when light scheme is active. */
  lightThemeColor?: string;
  /** Optional <meta name="theme-color"> value when dark scheme is active. */
  darkThemeColor?: string;
}

export const DEFAULT_COLOR_SCHEME_STORAGE_KEY = 'color_scheme';

export const COLOR_SCHEME_CONFIG = new InjectionToken<ColorSchemeConfig>('COLOR_SCHEME_CONFIG', {
  factory: () => ({
    storageKey: DEFAULT_COLOR_SCHEME_STORAGE_KEY,
  }),
});

export function provideColorScheme(config: ColorSchemeConfig): Provider {
  return { provide: COLOR_SCHEME_CONFIG, useValue: config };
}

/**
 * Shared light/dark color-scheme manager that defaults to the OS preference,
 * persists explicit overrides in localStorage, syncs <meta name="color-scheme">
 * and <meta name="theme-color">, and keeps multiple tabs in sync.
 */
@Injectable({
  providedIn: 'root',
})
export class ColorSchemeService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(COLOR_SCHEME_CONFIG);
  private readonly storageKey = this.config.storageKey ?? DEFAULT_COLOR_SCHEME_STORAGE_KEY;

  private readonly mediaQuery?: MediaQueryList;
  private readonly onMediaChange = (event: MediaQueryListEvent): void => {
    this._systemScheme.set(event.matches ? 'dark' : 'light');
    this.syncDocument();
  };
  private readonly onStorageChange = (event: StorageEvent): void => {
    if (event.key !== this.storageKey) {
      return;
    }
    const next = this.parsePreference(event.newValue);
    this._preference.set(next);
    this.syncDocument();
  };

  private readonly _systemScheme = signal<ResolvedColorScheme>('light');
  private readonly _preference = signal<ColorSchemePreference>('system');

  public readonly systemScheme = this._systemScheme.asReadonly();
  public readonly preference = this._preference.asReadonly();
  public readonly resolvedScheme = computed<ResolvedColorScheme>(() => {
    const pref = this._preference();
    return pref === 'system' ? this._systemScheme() : pref;
  });
  public readonly isDark = computed<boolean>(() => this.resolvedScheme() === 'dark');

  constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this._systemScheme.set(this.mediaQuery.matches ? 'dark' : 'light');
      this.mediaQuery.addEventListener('change', this.onMediaChange);
    }

    this._preference.set(this.readStoredPreference());
    this.syncDocument();

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.onStorageChange);
    }
  }

  /**
   * Two-state system-aware toggle: switches to the opposite of the currently rendered scheme.
   * When toggling back to match the current system preference, removes the stored override
   * so automatic OS switching resumes cleanly.
   */
  public toggle(): ResolvedColorScheme {
    const target: ResolvedColorScheme = this.resolvedScheme() === 'dark' ? 'light' : 'dark';
    if (target === this._systemScheme()) {
      this.setPreference('system');
    } else {
      this.setPreference(target);
    }
    return this.resolvedScheme();
  }

  public setPreference(preference: ColorSchemePreference): void {
    this._preference.set(preference);
    this.writeStoredPreference(preference);
    this.syncDocument();
  }

  public ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', this.onStorageChange);
    }
  }

  private parsePreference(value: string | null): ColorSchemePreference {
    if (value === 'light' || value === 'dark') {
      return value;
    }
    return 'system';
  }

  private readStoredPreference(): ColorSchemePreference {
    try {
      if (typeof localStorage === 'undefined') {
        return 'system';
      }
      return this.parsePreference(localStorage.getItem(this.storageKey));
    } catch {
      return 'system';
    }
  }

  private writeStoredPreference(preference: ColorSchemePreference): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      if (preference === 'system') {
        localStorage.removeItem(this.storageKey);
      } else {
        localStorage.setItem(this.storageKey, preference);
      }
    } catch {
      // Theme still applies to the active document even if storage is unavailable
    }
  }

  private syncDocument(): void {
    const pref = this._preference();
    const metaContent = pref === 'system' ? 'light dark' : pref;

    let colorSchemeMeta = this.document.querySelector('meta[name="color-scheme"]');
    if (!colorSchemeMeta && this.document.head) {
      colorSchemeMeta = this.document.createElement('meta');
      colorSchemeMeta.setAttribute('name', 'color-scheme');
      this.document.head.appendChild(colorSchemeMeta);
    }
    colorSchemeMeta?.setAttribute('content', metaContent);

    const themeColor = this.resolvedScheme() === 'dark' ? this.config.darkThemeColor : this.config.lightThemeColor;
    if (themeColor) {
      const themeMeta = this.document.querySelector('meta[name="theme-color"]');
      themeMeta?.setAttribute('content', themeColor);
    }
  }
}
