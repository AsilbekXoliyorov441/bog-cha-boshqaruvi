const TASHKENT_TZ = "Asia/Tashkent";

const isoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TASHKENT_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayISO(): string {
  return isoFormatter.format(new Date());
}

export function isWeekday(dateStr: string): boolean {
  // dateStr is "YYYY-MM-DD"; construct as UTC noon to avoid DST/offset edge cases.
  const day = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
  return day >= 1 && day <= 5; // Mon-Fri
}

export function monthRange(year: number, month: number): { start: string; endExclusive: string } {
  const pad = (n: number) => String(n).padStart(2, "0");
  const start = `${year}-${pad(month)}-01`;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const endExclusive = `${nextYear}-${pad(nextMonth)}-01`;
  return { start, endExclusive };
}

export function daysInMonth(year: number, month: number): string[] {
  const { start, endExclusive } = monthRange(year, month);
  const days: string[] = [];
  const cur = new Date(`${start}T12:00:00Z`);
  const end = new Date(`${endExclusive}T12:00:00Z`);
  while (cur < end) {
    days.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return days;
}
