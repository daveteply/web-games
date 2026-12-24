import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, it, expect, beforeEach } from 'vitest';

import { HighScoreManagerService, provideHighScores } from './high-score-manager';
import { StorageService } from './storage/storage.service';

describe('HighScoreManagerService', () => {
  let service: HighScoreManagerService;
  let storageService: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    storageService = TestBed.inject(StorageService);
    service = TestBed.inject(HighScoreManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should persist, sort, and truncate high scores to top 5 by default', async () => {
    [100, 500, 300, 900, 200, 750].forEach((score) => service.UpdateHighScores(score));

    const scores = await firstValueFrom(service.GetHighScores());
    expect(scores.map((s) => s.score)).toEqual([900, 750, 500, 300, 200]);
    expect(scores.find((s) => s.score === 750)?.highlight).toBe(true);
  });

  it('should respect custom storageKey and maxEntries from provideHighScores', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHighScores({ storageKey: 'Game2.HighScores', maxEntries: 3 })],
    });
    const customService = TestBed.inject(HighScoreManagerService);
    storageService = TestBed.inject(StorageService);

    [40, 10, 90, 60].forEach((score) => customService.UpdateHighScores(score));

    const scores = await firstValueFrom(customService.GetHighScores());
    expect(scores.map((s) => s.score)).toEqual([90, 60, 40]);
    expect(storageService.getItem('Game2.HighScores')).toHaveLength(3);
  });
});
