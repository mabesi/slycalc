import {
  ArchivoNarrow_700Bold,
} from '@expo-google-fonts/archivo-narrow';
import { Audiowide_400Regular } from '@expo-google-fonts/audiowide';
import { Bahianita_400Regular } from '@expo-google-fonts/bahianita';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { Megrim_400Regular } from '@expo-google-fonts/megrim';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { SyneMono_400Regular } from '@expo-google-fonts/syne-mono';

import { getActiveTheme, type ThemeId } from './active';

export const fontAssets = {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
  SyneMono_400Regular,
  ArchivoNarrow_700Bold,
  Bahianita_400Regular,
  Megrim_400Regular,
  Audiowide_400Regular,
};

export interface FontMap {
  ui: string;
  uiMedium: string;
  uiSemiBold: string;
  uiBold: string;
  mono: string;
  monoMedium: string;
  monoBold: string;
  syne: string;
  archivo: string;
  display: string;
  megrim: string;
  audiowide: string;
}

const XEN_FONTS: FontMap = {
  ui: 'SpaceGrotesk_400Regular',
  uiMedium: 'SpaceGrotesk_500Medium',
  uiSemiBold: 'SpaceGrotesk_600SemiBold',
  uiBold: 'SpaceGrotesk_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
  syne: 'SyneMono_400Regular',
  archivo: 'ArchivoNarrow_700Bold',
  display: 'Bahianita_400Regular',
  megrim: 'Megrim_400Regular',
  audiowide: 'Audiowide_400Regular',
};

const MODERN_FONTS: FontMap = {
  ui: 'SpaceGrotesk_400Regular',
  uiMedium: 'SpaceGrotesk_500Medium',
  uiSemiBold: 'SpaceGrotesk_600SemiBold',
  uiBold: 'SpaceGrotesk_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
  syne: 'SpaceGrotesk_500Medium',
  archivo: 'SpaceGrotesk_700Bold',
  display: 'SpaceGrotesk_700Bold',
  megrim: 'SpaceGrotesk_500Medium',
  audiowide: 'SpaceGrotesk_600SemiBold',
};

export const FONT_MAPS: Record<ThemeId, FontMap> = {
  xen: XEN_FONTS,
  modern: MODERN_FONTS,
  ember: MODERN_FONTS,
  orchid: MODERN_FONTS,
};

export const fonts = new Proxy({} as FontMap, {
  get: (_target, key) => FONT_MAPS[getActiveTheme()][key as keyof FontMap],
  ownKeys: () => Object.keys(FONT_MAPS[getActiveTheme()]),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});
