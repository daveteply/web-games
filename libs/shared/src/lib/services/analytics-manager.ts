import { Injectable, InjectionToken, Provider, inject } from '@angular/core';
import type { Dict } from 'mixpanel-browser';

export interface AnalyticsConfig {
  token: string;
  autocapture?: boolean;
  recordSessionsPercent?: number;
  enabled?: boolean;
}

export const ANALYTICS_CONFIG = new InjectionToken<AnalyticsConfig | null>('ANALYTICS_CONFIG', {
  factory: () => null,
});

export function provideAnalytics(config: AnalyticsConfig): Provider {
  return { provide: ANALYTICS_CONFIG, useValue: config };
}

export enum AnalyticsEventType {
  // Share
  ShareCTA = 1000,

  // Game Menu
  GameMenu = 2000,
  GameMenuAboutCTA = 2001,
  GameMenuSaveCTA = 2002,
  GameMenuSettingsCTA = 2003,
  GameMenuInstallAppCTA = 2004,

  // Level Complete Dialog
  LevelDialogNextCTA = 3000,

  // Intro Dialog
  IntroDialogRestoreCTA = 4000,
  IntroDialogNewGameCTA = 4001,
  IntroDialogConfirmNewGameCTA = 4002,
  IntroDialogCancelNewGameCTA = 4003,

  // Game Over Dialog
  GameOverDialogViewed = 5000,
  GameOverRestartLevelCTA = 5001,
  GameOverStartOverCTA = 5002,
  GameOverConfirmStartOverCTA = 5003,
  GameOverCancelStartOverCTA = 5004,

  // About Dialog
  AboutDialogViewed = 6000,

  // Game Lifecycle
  LevelStarted = 7000,
  LevelCompleted = 7001,
  GameOver = 7002,

  // Settings
  SettingsHapticsChanged = 8000,
  SettingsGameVolumeChanged = 8001,
  SettingsMusicVolumeChanged = 8002,
  SettingsClearHighScores = 8003,
  SettingsFactoryReset = 8004,
  SettingsLanguageChanged = 8005,

  // PWA
  PwaInstallPromptOutcome = 9000,
}

type MixpanelInstance = typeof import('mixpanel-browser').default;

@Injectable({
  providedIn: 'root',
})
export class AnalyticsManagerService {
  private readonly config = inject(ANALYTICS_CONFIG, { optional: true });
  private _mixpanel: MixpanelInstance | null = null;
  private _initPromise: Promise<void> | null = null;
  private _queue: ((mp: MixpanelInstance) => void)[] = [];

  constructor() {
    if (this.config?.token && this.config.enabled !== false) {
      void this.init(this.config.token);
    }
  }

  public init(token?: string): Promise<void> {
    if (this._initPromise) {
      return this._initPromise;
    }

    const resolvedToken = token ?? this.config?.token;
    if (!resolvedToken || this.config?.enabled === false) {
      return Promise.resolve();
    }

    const autocapture = this.config?.autocapture ?? true;
    const recordSessionsPercent = this.config?.recordSessionsPercent ?? 100;

    this._initPromise = import('mixpanel-browser')
      .then((module) => {
        const mp = module.default;
        mp.init(resolvedToken, {
          autocapture,
          record_sessions_percent: recordSessionsPercent,
        });
        this._mixpanel = mp;
        while (this._queue.length > 0) {
          const action = this._queue.shift();
          action?.(mp);
        }
      })
      .catch((err) => {
        console.warn('Mixpanel dynamic import/initialization failed:', err);
      });

    return this._initPromise;
  }

  public Log(logType: AnalyticsEventType, properties?: Dict): void {
    const eventName = AnalyticsEventType[logType] ?? `Event_${logType}`;
    this.Track(eventName, properties);
  }

  public Track(eventName: string, properties?: Dict): void {
    this.execute((mp) => {
      try {
        mp.track(eventName, properties);
      } catch (err) {
        console.warn(`Mixpanel track failed for event "${eventName}":`, err);
      }
    });
  }

  public Identify(uniqueId: string): void {
    this.execute((mp) => {
      try {
        mp.identify(uniqueId);
      } catch (err) {
        console.warn('Mixpanel identify failed:', err);
      }
    });
  }

  public SetUserProperties(properties: Dict): void {
    this.execute((mp) => {
      try {
        mp.people.set(properties);
      } catch (err) {
        console.warn('Mixpanel people.set failed:', err);
      }
    });
  }

  public Reset(): void {
    this.execute((mp) => {
      try {
        mp.reset();
      } catch (err) {
        console.warn('Mixpanel reset failed:', err);
      }
    });
  }

  private execute(action: (mp: MixpanelInstance) => void): void {
    if (this._mixpanel) {
      action(this._mixpanel);
    } else {
      this._queue.push(action);
    }
  }
}
