import { formatDateTime } from '@/features/tools/datetime';
import type { Locale } from '@/i18n';
import type { CalculationRow } from '@/storage/history';

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 48;
const BOTTOM = 48;
const LINE_HEIGHT = 13.5;
const MAX_CHARS = 96;

interface Line {
  text: string;
  title?: boolean;
}

const REPLACEMENTS: Record<string, string> = {
  '\u2212': '-',
  '\u2013': '-',
  '\u2014': '-',
  '\u2192': '->',
  '\u2190': '<-',
  '\u2264': '<=',
  '\u2265': '>=',
  '\u2026': '...',
  '\u2018': "'",
  '\u2019': "'",
  '\u201c': '"',
  '\u201d': '"',
  '\u20ac': 'EUR',
};

/** Converte o texto para caracteres representáveis em WinAnsi (Latin-1). */
function toWinAnsi(text: string): string {
  return Array.from(text)
    .map((char) => {
      const replacement = REPLACEMENTS[char];
      if (replacement) return replacement;
      const code = char.codePointAt(0) ?? 63;
      return code >= 32 && code <= 255 ? char : '?';
    })
    .join('');
}

function escapePdf(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrap(text: string, width: number): string[] {
  if (text.length <= width) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }
    if (current.length + 1 + word.length <= width) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildHistoryPdf(rows: CalculationRow[], locale: Locale): string {
  const lines: Line[] = [
    { text: 'Slycalc - Histórico', title: true },
    { text: `Gerado em ${formatDateTime(Date.now(), locale)}` },
    { text: '' },
  ];

  if (rows.length === 0) {
    lines.push({ text: 'Nenhum cálculo registrado.' });
  } else {
    for (const row of rows) {
      const date = formatDateTime(row.occurredAt ?? row.createdAt, locale);
      const place = row.place ? `  |  ${row.place}` : '';
      const text = `${date}  ${row.expression} = ${row.result}${place}`;
      for (const piece of wrap(text, MAX_CHARS)) {
        lines.push({ text: piece });
      }
    }
  }

  const pages: Line[][] = [];
  let page: Line[] = [];
  let y = PAGE_HEIGHT - MARGIN;
  for (const line of lines) {
    const advance = line.title ? 24 : LINE_HEIGHT;
    if (y - advance < BOTTOM && page.length > 0) {
      pages.push(page);
      page = [];
      y = PAGE_HEIGHT - MARGIN;
    }
    page.push(line);
    y -= advance;
  }
  if (page.length > 0) pages.push(page);

  const objects: string[] = [];
  const pageRefs = pages.map((_, index) => ({
    page: 5 + index * 2,
    content: 6 + index * 2,
  }));

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageRefs
    .map((ref) => `${ref.page} 0 R`)
    .join(' ')}] /Count ${pages.length} >>`;
  objects[3] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

  pages.forEach((pageLines, index) => {
    const ref = pageRefs[index];
    let content = '';
    let y = PAGE_HEIGHT - MARGIN;

    for (const line of pageLines) {
      const size = line.title ? 16 : 9.5;
      const font = line.title ? 'F2' : 'F1';
      y -= line.title ? 24 : LINE_HEIGHT;
      if (line.text) {
        content += `BT /${font} ${size} Tf 1 0 0 1 ${MARGIN} ${y.toFixed(1)} Tm (${escapePdf(
          toWinAnsi(line.text),
        )}) Tj ET\n`;
      }
    }

    content += `BT /F1 8 Tf 1 0 0 1 ${MARGIN} 30 Tm (Slycalc - página ${
      index + 1
    }/${pages.length}) Tj ET\n`;

    objects[ref.page] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ref.content} 0 R >>`;
    objects[ref.content] = `<< /Length ${content.length} >>\nstream\n${content}endstream`;
  });

  const maxObject = Math.max(...Object.keys(objects).map(Number));
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let id = 1; id <= maxObject; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${maxObject + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxObject; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${maxObject + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return pdf;
}

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** O PDF é montado em Latin-1; converte os caracteres em bytes e depois em base64. */
export function pdfToBase64(pdf: string): string {
  const bytes = Array.from(pdf, (char) => char.charCodeAt(0) & 0xff);
  let output = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    const triple = (first << 16) | ((second ?? 0) << 8) | (third ?? 0);
    output += BASE64[(triple >> 18) & 63];
    output += BASE64[(triple >> 12) & 63];
    output += second === undefined ? '=' : BASE64[(triple >> 6) & 63];
    output += third === undefined ? '=' : BASE64[triple & 63];
  }
  return output;
}
