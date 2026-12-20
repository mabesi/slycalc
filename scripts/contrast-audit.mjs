#!/usr/bin/env node
/**
 * Auditoria de contraste WCAG AAA/AA dos tokens de tema.
 *
 * Lê as paletas de src/theme/tokens.ts e verifica:
 * - textos normais: 4.5:1
 * - ícones e aros de botão: 3:1
 * - texto sobre botão de acento: 4.5:1
 *
 * Uso: npm run audit:contrast
 */
import fs from 'node:fs';
import path from 'node:path';

const TOKENS = path.join(process.cwd(), 'src/theme/tokens.ts');
const source = fs.readFileSync(TOKENS, 'utf8');

const palettes = {};
for (const match of source.matchAll(/const ([A-Z_]+): ThemeColors = \{([\s\S]*?)\n\};/g)) {
  const colors = {};
  for (const entry of match[2].matchAll(/(\w+): '(#[0-9A-Fa-f]{6})'/g)) {
    colors[entry[1]] = entry[2];
  }
  palettes[match[1]] = colors;
}

const toRgb = (hex) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));

const luminance = (rgb) => {
  const [red, green, blue] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const ratioOf = (a, b) => {
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
};

const contrast = (first, second) => ratioOf(luminance(toRgb(first)), luminance(toRgb(second)));

const contrastRgb = (first, second) => ratioOf(luminance(toRgb(first)), luminance(second));

const over = (hex, alpha, background) => {
  const fg = toRgb(hex);
  const bg = toRgb(background);
  return fg.map((value, index) => Math.round(value * alpha + bg[index] * (1 - alpha)));
};

const compositeContrast = (hex, alpha, background) =>
  contrastRgb(background, over(hex, alpha, background));

const TEXT_CHECKS = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text', 'surfaceElevated'],
  ['textSecondary', 'bg'],
  ['textSecondary', 'surface'],
  ['textSecondary', 'surfaceElevated'],
  ['textSecondary', 'panel'],
  ['textMuted', 'bg'],
  ['textMuted', 'surface'],
  ['textMuted', 'surfaceElevated'],
  ['textMuted', 'panel'],
  ['cyan', 'bg'],
  ['cyan', 'surface'],
  ['cyan', 'surfaceElevated'],
  ['cyanSoft', 'surfaceElevated'],
  ['accent', 'bg'],
  ['accent', 'surface'],
  ['accent', 'surfaceElevated'],
  ['violet', 'bg'],
  ['violet', 'surface'],
  ['violet', 'surfaceElevated'],
  ['violet', 'panel'],
  ['violetSoft', 'bg'],
  ['pink', 'surface'],
  ['danger', 'bg'],
  ['danger', 'surface'],
  ['gold', 'bg'],
  ['gold', 'surface'],
  ['gold', 'surfaceElevated'],
  ['onAccent', 'accent'],
  ['onGold', 'accent'],
  ['onGold', 'gold'],
];

const ICON_CHECKS = [
  ['heart', 'surface'],
  ['cyan', 'surface'],
];

const RINGS = ['cyan', 'accent', 'violetDeep'];
const RING_ALPHA = 0.8; // aro externo do componente Chunky (Modern/Ember/Orchid)

let failures = 0;

for (const [name, colors] of Object.entries(palettes)) {
  const label = name.replace('_', ' ').toLowerCase();
  const problems = [];

  for (const [fg, bg] of TEXT_CHECKS) {
    const ratio = contrast(colors[fg], colors[bg]);
    if (ratio < 4.5) {
      problems.push(`${fg}/${bg} = ${ratio.toFixed(2)} (mín. 4,5)`);
    }
  }

  for (const [fg, bg] of ICON_CHECKS) {
    const ratio = contrast(colors[fg], colors[bg]);
    if (ratio < 3) {
      problems.push(`${fg}/${bg} = ${ratio.toFixed(2)} (ícone, mín. 3,0)`);
    }
  }

  const equalsFace = over(colors.accent, 0.16, colors.surfaceElevated);
  const equalsRatio = contrastRgb(colors.accentBright, equalsFace);
  if (equalsRatio < 4.5) {
    problems.push(`accentBright/equalsFace = ${equalsRatio.toFixed(2)} (mín. 4,5)`);
  }

  // O Xen não usa o componente Chunky; seus limites vêm da arte do tema.
  if (!name.startsWith('XEN')) {
    for (const token of RINGS) {
      const ratio = compositeContrast(colors[token], RING_ALPHA, colors.bg);
      if (ratio < 3) {
        problems.push(`aro ${token} = ${ratio.toFixed(2)} (mín. 3,0)`);
      }
    }
  }

  if (problems.length > 0) {
    failures += problems.length;
    console.log(`✗ ${label}`);
    for (const problem of problems) console.log(`   ${problem}`);
  } else {
    console.log(`✓ ${label}`);
  }
}

console.log(
  failures === 0
    ? `\nContraste OK em ${Object.keys(palettes).length} paletas.`
    : `\n${failures} problema(s) de contraste.`,
);

process.exit(failures === 0 ? 0 : 1);
