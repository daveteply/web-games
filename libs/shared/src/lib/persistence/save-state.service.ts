import { Injectable, inject } from '@angular/core';
import { StorageService } from '../services/storage/storage.service';

/**
 * Generic typed checkpoint persistence service backed by StorageService.
 * Shared across games so each game can store its own save schema cleanly.
 */
@Injectable({
  providedIn: 'root',
})
export class SaveStateService {
  private readonly storageService = inject(StorageService);

  public has<T>(key: string, validator?: (data: T) => boolean): boolean {
    return this.load<T>(key, validator) !== null;
  }

  public load<T>(key: string, validator?: (data: T) => boolean): T | null {
    const data = this.storageService.getItem<T>(key);
    if (data === null || data === undefined) {
      return null;
    }
    if (validator && !validator(data)) {
      return null;
    }
    return data;
  }

  public save<T>(key: string, data: T): void {
    this.storageService.setItem(key, data);
  }

  public clear(key: string): void {
    this.storageService.removeItem(key);
  }
}
