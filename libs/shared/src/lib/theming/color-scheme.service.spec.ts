import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ColorSchemeService, provideColorScheme } from './color-scheme.service';

describe('ColorSchemeService', () => {
  let mediaListeners: ((event: MediaQueryListEvent) => void)[];
  let systemDark: boolean;
  let originalMatchMedia: typeof window.matchMedia;

  const STORAGE_KEY = 'test_color_scheme';

  beforeEach(() => {
    localStorage.clear();
    mediaListeners = [];
    systemDark = false;
    originalMatchMedia = window.matchMedia;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: systemDark,
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        mediaListeners.push(cb);
      },
      removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        mediaListeners = mediaListeners.filter((listener) => listener !== cb);
      },
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    localStorage.clear();
    document.querySelector('meta[name="color-scheme"]')?.remove();
    document.querySelector('meta[name="theme-color"]')?.remove();
  });

  function setup(): { service: ColorSchemeService; doc: Document } {
    const themeMeta = document.createElement('meta');
    themeMeta.setAttribute('name', 'theme-color');
    themeMeta.setAttribute('content', '#fffdf9');
    document.head.appendChild(themeMeta);

    TestBed.configureTestingModule({
      providers: [
        provideColorScheme({
          storageKey: STORAGE_KEY,
          lightThemeColor: '#fffdf9',
          darkThemeColor: '#0f172a',
        }),
      ],
    });

    return {
      service: TestBed.inject(ColorSchemeService),
      doc: TestBed.inject(DOCUMENT),
    };
  }

  it('should follow system preference by default and sync meta tags', () => {
    systemDark = true;
    const { service, doc } = setup();

    expect(service.preference()).toBe('system');
    expect(service.resolvedScheme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(doc.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
    expect(doc.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#0f172a');
  });

  it('should toggle opposite of system and revert to system when toggled back', () => {
    systemDark = false;
    const { service, doc } = setup();

    expect(service.resolvedScheme()).toBe('light');

    // Toggle to dark -> stores explicit 'dark' override
    service.toggle();
    expect(service.preference()).toBe('dark');
    expect(service.resolvedScheme()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    expect(doc.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark');
    expect(doc.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#0f172a');

    // Toggle back -> matches system ('light'), so clears stored override and returns to 'system'
    service.toggle();
    expect(service.preference()).toBe('system');
    expect(service.resolvedScheme()).toBe('light');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(doc.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
    expect(doc.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#fffdf9');
  });

  it('should keep an explicit override even when OS preference later changes to match it', () => {
    systemDark = false;
    const { service } = setup();

    service.toggle();
    expect(service.preference()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    // OS switches to dark -> stored override must NOT be cleared
    systemDark = true;
    mediaListeners.forEach((cb) => cb({ matches: true } as MediaQueryListEvent));
    expect(service.preference()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    // OS switches back to light -> still pinned to dark
    systemDark = false;
    mediaListeners.forEach((cb) => cb({ matches: false } as MediaQueryListEvent));
    expect(service.resolvedScheme()).toBe('dark');
  });

  it('should hydrate stored preference on startup and sync cross-tab storage events', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    const { service, doc } = setup();

    expect(service.preference()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(doc.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark');

    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: null }));
    expect(service.preference()).toBe('system');
    expect(service.isDark()).toBe(false);
    expect(doc.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
  });
});
