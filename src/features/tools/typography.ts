import { getActiveTheme, type ThemeId } from '@/theme/active';
import { FONT_MAPS, type FontMap } from '@/theme/fonts';

/**
 * Escala das telas de ferramentas.
 *
 * É um degrau acima da escala geral porque essas telas são densas:
 * rótulos de campo, chips e linhas de resultado precisam ser lidos em pé,
 * com o teclado aberto. A base de 16 px evita depender de zoom.
 */
function buildToolType(fonts: FontMap, modern: boolean) {
  return {
    label: {
      fontFamily: fonts.syne,
      fontSize: 16,
      letterSpacing: modern ? 0.1 : 0.2,
    },
    body: {
      fontFamily: fonts.ui,
      fontSize: 16,
      lineHeight: 23,
    },
    input: {
      fontFamily: fonts.monoMedium,
      fontSize: 22,
    },
    listTitle: {
      fontFamily: fonts.syne,
      fontSize: 17,
      letterSpacing: 0.1,
    },
    section: {
      fontFamily: modern ? fonts.uiSemiBold : fonts.mono,
      fontSize: 13,
      letterSpacing: 1.4,
      textTransform: 'uppercase' as const,
    },
    formulaLabel: {
      fontFamily: modern ? fonts.uiSemiBold : fonts.mono,
      fontSize: 14.5,
      letterSpacing: 1.3,
      textTransform: 'uppercase' as const,
    },
    formula: {
      fontFamily: fonts.mono,
      fontSize: 14,
      lineHeight: 20,
    },
    action: {
      fontFamily: fonts.uiSemiBold,
      fontSize: 17,
    },
  };
}

export type ToolTypeScale = ReturnType<typeof buildToolType>;

const TOOL_TYPE_MAPS: Record<ThemeId, ToolTypeScale> = {
  xen: buildToolType(FONT_MAPS.xen, false),
  modern: buildToolType(FONT_MAPS.modern, true),
  ember: buildToolType(FONT_MAPS.ember, true),
  orchid: buildToolType(FONT_MAPS.orchid, true),
};

export const toolType = new Proxy({} as ToolTypeScale, {
  get: (_target, key) => TOOL_TYPE_MAPS[getActiveTheme()][key as keyof ToolTypeScale],
  ownKeys: () => Object.keys(TOOL_TYPE_MAPS[getActiveTheme()]),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});
