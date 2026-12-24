import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PRNG } from '../utils/prng';
import { EmojiDataService, provideEmoji } from './emoji-data.service';
import { EmojiGroup } from './emoji-support';

describe('EmojiDataService', () => {
  const mockGroups: EmojiGroup[] = [
    {
      id: 'Smileys & Emotion',
      subGroup: [
        {
          id: 'face-smiling',
          codes: [
            { sequence: [0x1f600], version: 'E1.0', desc: 'grinning face' },
            { sequence: [0x1f603], version: 'E1.0', desc: 'grinning face with big eyes' },
          ],
        },
        {
          id: 'face-affection',
          codes: [{ sequence: [0x1f970], version: 'E11.0', desc: 'smiling face with hearts' }],
        },
      ],
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return cached emoji groups without fetching when cache is populated', async () => {
    const service = TestBed.inject(EmojiDataService);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    service.setEmojiDataCache(mockGroups);

    const groups = await service.loadEmojiGroups();
    expect(groups).toEqual(mockGroups);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('should fetch emoji dataset from configured dataUrl and filter by supported version', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideEmoji({ dataUrl: '/custom/emoji.json' })],
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ groups: mockGroups }),
    } as Response);

    const service = TestBed.inject(EmojiDataService);
    vi.spyOn(service, 'getMaxSupportedVersion').mockReturnValue(1.0);

    const groups = await service.loadEmojiGroups();
    expect(fetchSpy).toHaveBeenCalledWith('/custom/emoji.json');
    expect(groups).toHaveLength(1);
    expect(groups[0].subGroup).toHaveLength(1);
    expect(groups[0].subGroup[0].codes).toHaveLength(2);
  });

  it('should deterministically select a random emoji set with PRNG', () => {
    const service = TestBed.inject(EmojiDataService);
    const selectionA = service.selectRandomEmojiSet(mockGroups, 2, { rng: new PRNG(42) });
    const selectionB = service.selectRandomEmojiSet(mockGroups, 2, { rng: new PRNG(42) });

    expect(selectionA).not.toBeNull();
    expect(selectionA).toEqual(selectionB);
    expect(selectionA?.group).toBe('Smileys & Emotion');
    expect(selectionA?.emojis).toHaveLength(2);
  });

  it('should render an emoji onto a 2D canvas without WebGL', () => {
    const service = TestBed.inject(EmojiDataService);
    const canvas = service.renderEmojiToCanvas(mockGroups[0].subGroup[0].codes[0], 128, {
      backgroundColor: '#ffffff',
    });

    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas.width).toBe(128);
    expect(canvas.height).toBe(128);
  });
});
