import { fromZonedTime, toZonedTime } from 'date-fns-tz';

const TZ = 'America/Lima';
const DATE_TIME_RE = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/;
const DATE_ONLY_DMY = /^(\d{2})-(\d{2})-(\d{4})$/;
const DATE_ONLY_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const _pad = (n: number) => n.toString().padStart(2, '0');

export function getPeruvianNow(): Date {
  return new Date();
}

export function parsePeruvianDateTime(str: string): Date {
  const m = str.match(DATE_TIME_RE);
  if (!m)
    throw new Error(`Formato inválido: ${str}. Debe ser DD-MM-YYYY HH:MM:SS`);
  const [, day, month, year, hours, minutes, seconds] = m.map(Number);
  return fromZonedTime(
    `${year}-${_pad(month)}-${_pad(day)} ${_pad(hours)}:${_pad(minutes)}:${_pad(seconds)}`,
    TZ,
  );
}

export function parsePeruvianDateOnly(str: string): Date {
  let m = str.match(DATE_ONLY_DMY);
  if (m) {
    const [, day, month, year] = m.map(Number);
    return fromZonedTime(`${year}-${_pad(month)}-${_pad(day)} 00:00:00`, TZ);
  }
  m = str.match(DATE_ONLY_ISO);
  if (m) {
    const [, year, month, day] = m.map(Number);
    return fromZonedTime(`${year}-${_pad(month)}-${_pad(day)} 00:00:00`, TZ);
  }
  throw new Error(`Formato inválido: ${str}. Debe ser DD-MM-YYYY o YYYY-MM-DD`);
}

export function formatPeruvianDateTime(date: Date): string {
  const z = toZonedTime(date, TZ);
  return `${_pad(z.getDate())}-${_pad(z.getMonth() + 1)}-${z.getFullYear()} ${_pad(z.getHours())}:${_pad(z.getMinutes())}:${_pad(z.getSeconds())}`;
}

export function formatPeruvianDateOnly(date: Date): string {
  const z = toZonedTime(date, TZ);
  return `${_pad(z.getDate())}-${_pad(z.getMonth() + 1)}-${z.getFullYear()}`;
}

export function isValidPeruvianDateTime(str: unknown): str is string {
  if (typeof str !== 'string') return false;
  const m = str.match(DATE_TIME_RE);
  if (!m) return false;
  const [, day, month, year, hours, minutes, seconds] = m.map(Number);
  const d = new Date(year, month - 1, day, hours, minutes, seconds);
  return (
    d.getDate() === day &&
    d.getMonth() === month - 1 &&
    d.getFullYear() === year
  );
}

export function isValidPeruvianDateOnly(str: unknown): str is string {
  if (typeof str !== 'string') return false;
  let m = str.match(DATE_ONLY_DMY);
  if (m) {
    const [, day, month, year] = m.map(Number);
    const d = new Date(year, month - 1, day);
    return (
      d.getDate() === day &&
      d.getMonth() === month - 1 &&
      d.getFullYear() === year
    );
  }
  m = str.match(DATE_ONLY_ISO);
  if (m) {
    const [, year, month, day] = m.map(Number);
    const d = new Date(year, month - 1, day);
    return (
      d.getDate() === day &&
      d.getMonth() === month - 1 &&
      d.getFullYear() === year
    );
  }
  return false;
}

export function applyTimeToDateOnly(dateOnly: Date, timeSource: Date): Date {
  const result = new Date(dateOnly);
  result.setHours(
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    timeSource.getMilliseconds(),
  );
  return result;
}

export function transformPeruvianDateTime({
  value,
  obj,
  key,
}: {
  value: unknown;
  obj?: Record<string, unknown>;
  key?: string;
}): Date {
  if (value == null)
    throw new Error(
      `El campo ${key} es requerido (formato DD-MM-YYYY HH:MM:SS)`,
    );
  if (typeof value === 'string') return parsePeruvianDateTime(value);
  if (value instanceof Date) {
    if (!isNaN(value.getTime())) return value;
    if (key && obj) {
      const raw = obj[key];
      if (typeof raw === 'string') return parsePeruvianDateTime(raw);
    }
  }
  throw new Error(`Formato inválido para ${key}. Debe ser DD-MM-YYYY HH:MM:SS`);
}

export function transformPeruvianDateOnly({
  value,
  obj,
  key,
}: {
  value: unknown;
  obj?: Record<string, unknown>;
  key?: string;
}): Date | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string') return parsePeruvianDateOnly(value);
  if (value instanceof Date) {
    if (!isNaN(value.getTime())) return value;
    if (key && obj) {
      const raw = obj[key];
      if (typeof raw === 'string') return parsePeruvianDateOnly(raw);
    }
  }
  throw new Error(
    `Formato inválido para ${key}. Debe ser DD-MM-YYYY o YYYY-MM-DD`,
  );
}
