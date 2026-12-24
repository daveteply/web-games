import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { StorageService, provideStorage } from './storage.service';

describe('StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should read, write, remove, and clear unprefixed keys by default', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(StorageService);

    service.setItem('High.Scores', [100, 200]);
    expect(service.getItem<number[]>('High.Scores')).toEqual([100, 200]);
    expect(localStorage.getItem('High.Scores')).toBe('[100,200]');

    service.removeItem('High.Scores');
    expect(service.getItem('High.Scores')).toBeNull();
  });

  it('should isolate keys and scoped clear() when a storage prefix is configured', () => {
    localStorage.setItem('High.Scores', JSON.stringify([{ score: 999 }]));

    TestBed.configureTestingModule({
      providers: [provideStorage({ prefix: 'game2:' })],
    });
    const service = TestBed.inject(StorageService);

    service.setItem('High.Scores', [{ score: 42 }]);
    service.setItem('Settings.Volume', 0.8);

    expect(localStorage.getItem('game2:High.Scores')).toBe(JSON.stringify([{ score: 42 }]));
    expect(service.getItem<{ score: number }[]>('High.Scores')).toEqual([{ score: 42 }]);

    service.clear();

    expect(service.getItem('High.Scores')).toBeNull();
    expect(service.getItem('Settings.Volume')).toBeNull();
    // Sibling app storage remains untouched
    expect(localStorage.getItem('High.Scores')).toBe(JSON.stringify([{ score: 999 }]));
  });
});
