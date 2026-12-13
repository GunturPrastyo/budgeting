const ID_TIMEZONE = "Asia/Jakarta";

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const thousandFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: ID_TIMEZONE,
});

const fullDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: ID_TIMEZONE,
});

const monthYearFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: ID_TIMEZONE,
});

const isoDateFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: ID_TIMEZONE,
});

export function formatIDR(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return idrFormatter.format(safeInt);
}

export function formatCompactIDR(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  const sign = safeInt < 0 ? "-" : "";
  const abs = Math.abs(safeInt);

  if (abs >= 1_000_000_000) {
    const val = Math.round((abs / 1_000_000_000) * 10) / 10;
    return `${sign}Rp ${String(val).replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    const val = Math.round((abs / 1_000_000) * 10) / 10;
    return `${sign}Rp ${String(val).replace(".", ",")} jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp ${val} rb`;
  }
  return `${sign}Rp ${abs}`;
}

export function formatThousandID(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return thousandFormatter.format(safeInt);
}

export function parseIDRDigits(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

export function getJakartaDateKey(date: Date): string {
  return isoDateFormatter.format(date);
}

export function parseDateInputToUTCNoon(dateStr: string): Date {
  return new Date(`${dateStr}T12:00:00.000Z`);
}

export function toDateInputValue(date: Date = new Date()): string {
  return getJakartaDateKey(date);
}

export function formatDateID(date: Date): string {
  return shortDateFormatter.format(date);
}

export function formatFullDateID(date: Date): string {
  return fullDateFormatter.format(date);
}

export function formatPeriodRangeID(startDate: Date, endDate: Date): string {
  return `${formatDateID(startDate)} – ${formatDateID(endDate)}`;
}

export function getDefaultMonthPeriod(now: Date = new Date()): {
  name: string;
  startDate: string;
  endDate: string;
} {
  const todayKey = getJakartaDateKey(now);
  const [yearStr, monthStr] = todayKey.split("-");
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const startDate = `${yearStr}-${monthStr}-01`;
  const endDate = `${yearStr}-${monthStr}-${String(lastDay).padStart(2, "0")}`;
  const rawMonthName = monthYearFormatter.format(
    parseDateInputToUTCNoon(startDate)
  );
  const name = rawMonthName.charAt(0).toUpperCase() + rawMonthName.slice(1);

  return { name, startDate, endDate };
}
