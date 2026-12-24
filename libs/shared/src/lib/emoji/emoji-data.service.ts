import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, Provider, inject, isDevMode } from '@angular/core';
import { arrayShuffle } from '../utils/array-shuffle';
import { PRNG } from '../utils/prng';
import {
  EMOJI_FONT_STACK,
  EmojiCode,
  EmojiDataPayload,
  EmojiGroup,
  detectMaxSupportedEmojiVersion,
  filterSupportedEmojis,
} from './emoji-support';

export const DEFAULT_EMOJI_DATA_URL = 'assets/emoji-data.json';

export interface EmojiConfig {
  /** URL for the compiled Unicode emoji dataset JSON. Defaults to 'assets/emoji-data.json'. */
  dataUrl?: string;
}

export const EMOJI_CONFIG = new InjectionToken<EmojiConfig>('EMOJI_CONFIG', {
  factory: () => ({ dataUrl: DEFAULT_EMOJI_DATA_URL }),
});

export function provideEmoji(config: EmojiConfig): Provider {
  return { provide: EMOJI_CONFIG, useValue: config };
}

export interface EmojiSelection {
  group: string;
  subGroups: string[];
  emojis: EmojiCode[];
}

export interface EmojiCanvasOptions {
  /** Canvas background fill color; omit or pass 'transparent' for transparent background. */
  backgroundColor?: string;
  /** Font size as a fraction of canvas size. Defaults to 0.72. */
  fontScale?: number;
}

/**
 * Renderer-agnostic emoji dataset loader, device capability profiler, random selector,
 * and 2D canvas renderer. Zero WebGL / Three.js dependency.
 */
@Injectable({
  providedIn: 'root',
})
export class EmojiDataService {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(EMOJI_CONFIG);

  private _emojiDataCache: EmojiGroup[] | null = null;
  private _maxSupportedVersion: number | null = null;
  private _isLoading = false;

  private get dataUrl(): string {
    return this.config.dataUrl ?? DEFAULT_EMOJI_DATA_URL;
  }

  public setEmojiDataCache(groups: EmojiGroup[]): void {
    this._emojiDataCache = groups;
  }

  public getMaxSupportedVersion(): number {
    if (this._maxSupportedVersion === null) {
      this._maxSupportedVersion = detectMaxSupportedEmojiVersion(this.document);
      if (isDevMode()) {
        console.info(`Detected max supported Emoji version: E${this._maxSupportedVersion}`);
      }
    }
    return this._maxSupportedVersion;
  }

  public async preload(): Promise<void> {
    if (this._emojiDataCache || this._isLoading) return;
    try {
      await this.loadEmojiGroups();
    } catch {
      // Background preload can fail silently
    }
  }

  public async loadEmojiGroups(): Promise<EmojiGroup[]> {
    if (this._emojiDataCache) {
      return this._emojiDataCache;
    }

    this._isLoading = true;
    try {
      if (typeof fetch === 'undefined') {
        return [];
      }
      const response = await fetch(this.dataUrl);
      if (!response.ok) {
        throw new Error(`Failed to load emoji data: ${response.statusText}`);
      }
      const data: EmojiDataPayload | EmojiGroup[] = await response.json();
      const groups: EmojiGroup[] = Array.isArray(data) ? data : data.groups;

      const maxVersion = this.getMaxSupportedVersion();
      this._emojiDataCache = filterSupportedEmojis(groups, maxVersion);
      return this._emojiDataCache;
    } finally {
      this._isLoading = false;
    }
  }

  public selectRandomEmojiSet(
    emojiGroups: EmojiGroup[],
    count: number,
    options?: { rng?: PRNG; maxSubGroups?: number },
  ): EmojiSelection | null {
    if (!emojiGroups.length || count <= 0) {
      return null;
    }

    const rng = options?.rng;
    const maxSubGroups = options?.maxSubGroups ?? 5;
    const groupIndex = rng ? rng.nextInt(0, emojiGroups.length - 1) : Math.floor(Math.random() * emojiGroups.length);
    const selectedGroup = emojiGroups[groupIndex];

    const shuffledSubGroups = arrayShuffle(selectedGroup.subGroup, rng);
    const chosenSubGroups = shuffledSubGroups.slice(0, maxSubGroups);
    const pool = chosenSubGroups.flatMap((sg) => sg.codes);
    const emojis = arrayShuffle(pool, rng).slice(0, count);

    return {
      group: selectedGroup.id,
      subGroups: chosenSubGroups.map((sg) => sg.id),
      emojis,
    };
  }

  public renderEmojiToCanvas(emoji: EmojiCode | string, size = 256, options?: EmojiCanvasOptions): HTMLCanvasElement {
    const canvas = this.document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      const bg = options?.backgroundColor;
      if (bg && bg !== 'transparent') {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, size, size);
      }

      const fontScale = options?.fontScale ?? 0.72;
      const fontSize = Math.floor(size * fontScale);
      ctx.font = `${fontSize}px ${EMOJI_FONT_STACK}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const glyph = typeof emoji === 'string' ? emoji : String.fromCodePoint(...emoji.sequence);
      const metrics = ctx.measureText(glyph);
      let y = size / 2;
      if (metrics.actualBoundingBoxAscent && metrics.actualBoundingBoxDescent) {
        y = (size + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
      }
      ctx.fillText(glyph, size / 2, y);
    }

    return canvas;
  }
}
