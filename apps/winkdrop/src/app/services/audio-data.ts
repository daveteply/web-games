import { AudioTrackDefinition } from '@web-games/shared';

export enum AudioType {
  LevelChange,
  Swipe,
  MatchFound,
  TileRemove,
  InvalidSwipe,
  Hint,
  TimeBonus,
  RareBonus,
  GameOver,
}

export const WINKDROP_AUDIO_TRACKS: AudioTrackDefinition[] = [
  { id: AudioType.LevelChange, url: 'assets/audio/mixkit-magic-festive-melody-2986.mp3', channel: 'sfx' },
  { id: AudioType.Swipe, url: 'assets/audio/mixkit-robot-positive-item-acquired-3205.mp3', channel: 'sfx' },
  { id: AudioType.MatchFound, url: 'assets/audio/mixkit-fairy-magic-sparkle-871.mp3', channel: 'sfx' },
  { id: AudioType.TileRemove, url: 'assets/audio/piece-remove.mp3', channel: 'sfx' },
  { id: AudioType.InvalidSwipe, url: 'assets/audio/mixkit-high-tech-notification-bleep-2519.mp3', channel: 'sfx' },
  { id: AudioType.Hint, url: 'assets/audio/mixkit-fast-swipe-zoom-2627.mp3', channel: 'sfx' },
  { id: AudioType.TimeBonus, url: 'assets/audio/mixkit-game-flute-bonus-2313.mp3', channel: 'sfx' },
  { id: AudioType.RareBonus, url: 'assets/audio/mixkit-choir-harp-bless-657.mp3', channel: 'sfx' },
  { id: AudioType.GameOver, url: 'assets/audio/mixkit-fairytale-game-over-1945.mp3', channel: 'sfx' },
];
