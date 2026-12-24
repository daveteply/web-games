import { Injectable, InjectionToken, Provider, inject } from '@angular/core';

export interface StorageConfig {
  /** Optional key prefix (e.g. 'game2:') to isolate storage per app on shared origins. */
  prefix?: string;
}

export const STORAGE_CONFIG = new InjectionToken<StorageConfig>('STORAGE_CONFIG', {
  factory: () => ({ prefix: '' }),
});

export function provideStorage(config: StorageConfig): Provider {
  return { provide: STORAGE_CONFIG, useValue: config };
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly config = inject(STORAGE_CONFIG);

  private get prefix(): string {
    return this.config.prefix ?? '';
  }

  private resolveKey(key: string): string {
    return this.prefix ? `${this.prefix}${key}` : key;
  }

  public getItem<T>(key: string): T | null {
    const resolvedKey = this.resolveKey(key);
    try {
      const data = localStorage.getItem(resolvedKey);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.warn(`Failed to read key ${resolvedKey} from localStorage`, e);
      return null;
    }
  }

  public setItem<T>(key: string, value: T): void {
    const resolvedKey = this.resolveKey(key);
    try {
      localStorage.setItem(resolvedKey, JSON.stringify(value));
    } catch (e) {
      console.warn(`Failed to save key ${resolvedKey} to localStorage`, e);
    }
  }

  public removeItem(key: string): void {
    const resolvedKey = this.resolveKey(key);
    try {
      localStorage.removeItem(resolvedKey);
    } catch (e) {
      console.warn(`Failed to remove key ${resolvedKey} from localStorage`, e);
    }
  }

  /**
   * Clears stored data. When a storage prefix is configured, only keys under that
   * prefix are removed so sibling apps on the same origin are never affected.
   */
  public clear(keys?: string[]): void {
    try {
      if (keys && keys.length > 0) {
        for (const key of keys) {
          localStorage.removeItem(this.resolveKey(key));
        }
        return;
      }

      if (this.prefix) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const storageKey = localStorage.key(i);
          if (storageKey && storageKey.startsWith(this.prefix)) {
            keysToRemove.push(storageKey);
          }
        }
        for (const key of keysToRemove) {
          localStorage.removeItem(key);
        }
        return;
      }

      localStorage.clear();
    } catch (e) {
      console.warn(`Failed to clear localStorage`, e);
    }
  }
}
