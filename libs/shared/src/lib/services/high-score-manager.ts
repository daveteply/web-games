import { Injectable, InjectionToken, Provider, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StorageService } from './storage/storage.service';

export const DEFAULT_HIGH_SCORES_STORAGE_KEY = 'High.Scores';
export const DEFAULT_MAX_HIGH_SCORES = 5;

export interface HighScoreConfig {
  storageKey?: string;
  maxEntries?: number;
}

export const HIGH_SCORE_CONFIG = new InjectionToken<HighScoreConfig>('HIGH_SCORE_CONFIG', {
  factory: () => ({
    storageKey: DEFAULT_HIGH_SCORES_STORAGE_KEY,
    maxEntries: DEFAULT_MAX_HIGH_SCORES,
  }),
});

export function provideHighScores(config: HighScoreConfig): Provider {
  return { provide: HIGH_SCORE_CONFIG, useValue: config };
}

export interface HighScore {
  occurred: Date;
  score: number;
  highlight?: boolean;
  hasBeenHighlighted?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class HighScoreManagerService {
  private storageService = inject(StorageService);
  private config = inject(HIGH_SCORE_CONFIG);

  private get storageKey(): string {
    return this.config.storageKey ?? DEFAULT_HIGH_SCORES_STORAGE_KEY;
  }

  private get maxEntries(): number {
    return this.config.maxEntries ?? DEFAULT_MAX_HIGH_SCORES;
  }

  public UpdateHighScores(gameOverScore: number): void {
    const scores = this.storageService.getItem<HighScore[]>(this.storageKey);
    if (scores) {
      // clear highlights
      scores.forEach((s) => (s.highlight = false));
      // add new element
      scores.push({ occurred: new Date(), score: gameOverScore, highlight: true });
      // sort by highest score
      scores.sort((a, b) => (a.score > b.score ? -1 : 1));
      // store only top N highest scores
      this.storeScores(scores.slice(0, this.maxEntries));
    } else {
      const newScores: HighScore[] = [];
      newScores.push({ occurred: new Date(), score: gameOverScore, highlight: true });
      this.storeScores(newScores);
    }
  }

  public GetHighScores(): Observable<HighScore[]> {
    return new Observable((observer) => {
      const scores = this.storageService.getItem<HighScore[]>(this.storageKey);
      if (scores) {
        observer.next(scores);
      }
      observer.complete();
    });
  }

  public ClearHighScores(): void {
    this.storageService.removeItem(this.storageKey);
  }

  private storeScores(scores: HighScore[]): void {
    this.storageService.setItem(this.storageKey, scores);
  }
}
