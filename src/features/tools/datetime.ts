import type { Locale } from '@/i18n';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Data e hora no formato digitável: 12/12/2026 20:30 (en: 12/12 mesmo formato visual). */
export function formatDateTimeInput(date: Date, locale: Locale): string {
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const datePart = locale === 'en' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
  return `${datePart} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Máscara progressiva sobre 12 dígitos: DDMMAAAAHHMM. */
export function maskDateTime(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 12);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  const hour = digits.slice(8, 10);
  const minute = digits.slice(10, 12);

  let out = day;
  if (month) out += `/${month}`;
  if (year) out += `/${year}`;
  if (hour) out += ` ${hour}`;
  if (minute) out += `:${minute}`;
  return out;
}

/** Converte o texto mascarado em timestamp local. Null quando a data é inválida. */
export function parseDateTime(text: string, locale: Locale): number | null {
  const match = text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);

  const day = locale === 'en' ? second : first;
  const month = locale === 'en' ? first : second;
  if (month < 1 || month > 12 || day < 1 || hour > 23 || minute > 59) return null;

  const date = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date.getTime();
}

export function formatDateTime(timestamp: number, locale: Locale): string {
  return formatDateTimeInput(new Date(timestamp), locale);
}

export function formatDateInput(date: Date, locale: Locale): string {
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  return locale === 'en' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}

export function maskDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  let out = day;
  if (month) out += `/${month}`;
  if (year) out += `/${year}`;
  return out;
}

export function parseDate(text: string, locale: Locale): number | null {
  const match = text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = Number(match[3]);
  const day = locale === 'en' ? second : first;
  const month = locale === 'en' ? first : second;
  if (month < 1 || month > 12 || day < 1) return null;
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date.getTime();
}

export function formatDate(timestamp: number, locale: Locale): string {
  return formatDateInput(new Date(timestamp), locale);
}
