import {
  ApplicationConfig,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideAudioEngine, provideColorScheme, provideEmoji, provideStorage } from '@web-games/shared';
import { AppRoutingModule } from './app-routing.module';
import { GameTileTextureService } from './game/services/game-tile-texture.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    importProvidersFrom(AppRoutingModule),
    provideStorage({ prefix: 'winkdrop_' }),
    provideColorScheme({
      storageKey: 'winkdrop_color_scheme',
      lightThemeColor: '#fffdf9',
      darkThemeColor: '#0f172a',
    }),
    provideEmoji({ dataUrl: 'assets/emoji-data.json' }),
    provideAudioEngine({
      sfxVolumeKey: 'sfx_volume',
      musicVolumeKey: 'music_volume',
      defaultSfxVolume: 1,
      defaultMusicVolume: 1,
    }),
    provideAppInitializer(() => inject(GameTileTextureService).initialize()),
  ],
};
