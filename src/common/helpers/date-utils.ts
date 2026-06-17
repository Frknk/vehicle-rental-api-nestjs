export function parsePeruvianDateTime(str: string): Date {
  const regex = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/;
  const m = str.match(regex);
  if (!m)
    throw new Error(`Formato inválido: ${str}. Debe ser DD-MM-YYYY HH:MM:SS`);
  const [, day, month, year, hours, minutes, seconds] = m.map(Number);
  return new Date(year, month - 1, day, hours, minutes, seconds);
}

export function parsePeruvianDateOnly(str: string): Date {
  const dmy = /^(\d{2})-(\d{2})-(\d{4})$/;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
  let m = str.match(dmy);
  if (m) {
    const [, day, month, year] = m.map(Number);
    return new Date(year, month - 1, day);
  }
  m = str.match(iso);
  if (m) {
    const [, year, month, day] = m.map(Number);
    return new Date(year, month - 1, day);
  }
  throw new Error(`Formato inválido: ${str}. Debe ser DD-MM-YYYY o YYYY-MM-DD`);
}

export function formatPeruvianDateTime(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatPeruvianDateOnly(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}

export function isValidPeruvianDateTime(str: unknown): str is string {
  if (typeof str !== 'string') return false;
  const regex = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/;
  const m = str.match(regex);
  if (!m) return false;
  const [, day, month, year, hours, minutes, seconds] = m.map(Number);
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  return (
    date.getDate() === day &&
    date.getMonth() === month - 1 &&
    date.getFullYear() === year
  );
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
  throw new Error(`Formato inválido para ${key}. Debe ser DD-MM-YYYY o YYYY-MM-DD`);
}

export function isValidPeruvianDateOnly(str: unknown): str is string {
  if (typeof str !== 'string') return false;
  const dmy = /^(\d{2})-(\d{2})-(\d{4})$/;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
  let m = str.match(dmy);
  if (m) {
    const [, day, month, year] = m.map(Number);
    const date = new Date(year, month - 1, day);
    return (
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year
    );
  }
  m = str.match(iso);
  if (m) {
    const [, year, month, day] = m.map(Number);
    const date = new Date(year, month - 1, day);
    return (
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year
    );
  }
  return false;
}
