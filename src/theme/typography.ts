import { getActiveTheme, type ThemeId } from './active';
import { FONT_MAPS, type FontMap } from './fonts';

/**
 * Escala tipográfica única do app.
 *
 * Regras:
 * - Nenhuma tela define tamanho de fonte fora daqui.
 * - Piso funcional: 11 px. Abaixo disso, só elementos decorativos.
 * - Números usam monoespaçada; títulos de tela usam a display do tema.
 * - Telas que não são a Home usam os tamanhos fixos; a Home escala pelo desenho.
 */
function buildType(fonts: FontMap, modern: boolean) {
  return {
    screenTitle: {
      fontFamily: fonts.display,
      fontSize: modern ? 25 : 26,
      letterSpacing: modern ? 0.3 : 1.5,
    },
    sectionLabel: {
      fontFamily: modern ? fonts.uiSemiBold : fonts.mono,
      fontSize: 12,
      letterSpacing: 1.4,
      textTransform: 'uppercase' as const,
    },
    listTitle: {
      fontFamily: fonts.syne,
      fontSize: 16,
      letterSpacing: 0.1,
    },
    body: {
      fontFamily: fonts.ui,
      fontSize: 15,
      lineHeight: 22,
    },
    bodySmall: {
      fontFamily: fonts.ui,
      fontSize: 14,
      lineHeight: 20,
    },
    controlLabel: {
      fontFamily: fonts.syne,
      fontSize: 15,
      letterSpacing: 0.2,
    },
    helper: {
      fontFamily: fonts.syne,
      fontSize: 14,
      letterSpacing: 0.2,
    },
    formula: {
      fontFamily: fonts.mono,
      fontSize: 15,
      lineHeight: 22,
    },
    actionLink: {
      fontFamily: fonts.syne,
      fontSize: 16,
      letterSpacing: 0.1,
    },
    displayExpression: {
      fontFamily: fonts.mono,
      fontSize: 14.5,
    },
    caption: {
      fontFamily: fonts.syne,
      fontSize: 12,
      lineHeight: 17,
    },
    value: {
      fontFamily: fonts.monoMedium,
      fontSize: 17.5,
    },
    valueLarge: {
      fontFamily: fonts.mono,
      fontSize: 30,
      letterSpacing: -0.8,
    },
    button: {
      fontFamily: fonts.uiSemiBold,
      fontSize: 16,
    },
  };
}

export type TypeScale = ReturnType<typeof buildType>;

export const TYPE_MAPS: Record<ThemeId, TypeScale> = {
  xen: buildType(FONT_MAPS.xen, false),
  modern: buildType(FONT_MAPS.modern, true),
  ember: buildType(FONT_MAPS.ember, true),
  orchid: buildType(FONT_MAPS.orchid, true),
};

export const type = new Proxy({} as TypeScale, {
  get: (_target, key) => TYPE_MAPS[getActiveTheme()][key as keyof TypeScale],
  ownKeys: () => Object.keys(TYPE_MAPS[getActiveTheme()]),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});
