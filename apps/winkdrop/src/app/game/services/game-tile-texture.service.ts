import { Injectable, inject } from '@angular/core';
import { EmojiDataService, EmojiGroup } from '@web-games/shared';
import { environment } from '../../../environments/environment';

export interface EmojiSequence {
  desc: string;
  sequence: number[];
  ver: string;
  dataUrl?: string;
}

const FALLBACK_EMOJI_GROUPS: EmojiGroup[] = [
  {
    id: 'Fallback',
    subGroup: [
      {
        id: 'basic',
        codes: [
          { sequence: [0x1f600], version: 'E1.0', versionNum: 1.0, desc: 'grinning face' },
          { sequence: [0x1f603], version: 'E0.6', versionNum: 0.6, desc: 'grinning face with big eyes' },
          { sequence: [0x1f609], version: 'E0.6', versionNum: 0.6, desc: 'winking face' },
          { sequence: [0x1f60d], version: 'E0.6', versionNum: 0.6, desc: 'smiling face with heart-eyes' },
          { sequence: [0x1f60e], version: 'E1.0', versionNum: 1.0, desc: 'smiling face with sunglasses' },
          { sequence: [0x1f31f], version: 'E0.6', versionNum: 0.6, desc: 'glowing star' },
          { sequence: [0x1f34e], version: 'E0.6', versionNum: 0.6, desc: 'red apple' },
          { sequence: [0x1f355], version: 'E0.6', versionNum: 0.6, desc: 'pizza' },
          { sequence: [0x1f680], version: 'E0.6', versionNum: 0.6, desc: 'rocket' },
          { sequence: [0x1f3b5], version: 'E0.6', versionNum: 0.6, desc: 'musical note' },
          { sequence: [0x1f389], version: 'E0.6', versionNum: 0.6, desc: 'party popper' },
          { sequence: [0x1f525], version: 'E0.6', versionNum: 0.6, desc: 'fire' },
        ],
      },
    ],
  },
];

@Injectable({
  providedIn: 'root',
})
export class GameTileTextureService {
  private readonly emojiDataService = inject(EmojiDataService);
  private _emojiDataCache: EmojiGroup[] | null = null;

  public get MaxSupportedEmojiVersion(): number {
    return this.emojiDataService.getMaxSupportedVersion();
  }

  public async initialize(): Promise<void> {
    if (this._emojiDataCache) {
      return;
    }
    try {
      const groups = await this.emojiDataService.loadEmojiGroups();
      if (groups.length > 0) {
        this._emojiDataCache = groups;
      }
    } catch {
      // Fall back to built-in E1.0 set if dataset fetch is unavailable
    }
  }

  public SetEmojiDataCache(groups: EmojiGroup[]): void {
    this._emojiDataCache = groups;
    this.emojiDataService.setEmojiDataCache(groups);
  }

  public GetSupportedEmojiGroups(): EmojiGroup[] {
    return this._emojiDataCache ?? FALLBACK_EMOJI_GROUPS;
  }

  public RandomEmojiCodeList(playableTextureCount: number): EmojiSequence[] {
    const groups = this.GetSupportedEmojiGroups();
    if (!groups.length) {
      return [];
    }

    const selection = this.emojiDataService.selectRandomEmojiSet(groups, playableTextureCount, {
      maxSubGroups: 5,
    });
    if (!selection) {
      return [];
    }

    if (!environment.production) {
      console.info('emoji group: ', selection.group);
    }

    return selection.emojis.map((s) => ({
      desc: s.desc,
      sequence: s.sequence,
      ver: s.version,
    }));
  }
}
