import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { StorageService, provideStorage } from '../services/storage/storage.service';
import { SaveStateService } from './save-state.service';

interface MockCheckpoint {
  stage: number;
  score: number;
}

describe('SaveStateService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should save, validate, load, and clear typed checkpoints', () => {
    TestBed.configureTestingModule({
      providers: [provideStorage({ prefix: 'game2:' })],
    });

    const service = TestBed.inject(SaveStateService);
    const storage = TestBed.inject(StorageService);
    const validator = (data: MockCheckpoint) => data.stage > 0;

    expect(service.has<MockCheckpoint>('Save.State', validator)).toBe(false);

    service.save<MockCheckpoint>('Save.State', { stage: 4, score: 1200 });
    expect(service.has<MockCheckpoint>('Save.State', validator)).toBe(true);
    expect(service.load<MockCheckpoint>('Save.State', validator)).toEqual({ stage: 4, score: 1200 });
    expect(storage.getItem<MockCheckpoint>('Save.State')).toEqual({ stage: 4, score: 1200 });

    service.save<MockCheckpoint>('Save.State', { stage: 0, score: 0 });
    expect(service.load<MockCheckpoint>('Save.State', validator)).toBeNull();

    service.clear('Save.State');
    expect(service.load<MockCheckpoint>('Save.State')).toBeNull();
  });
});
