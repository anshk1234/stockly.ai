import { getCalendar } from "trading-sessions";

const nyseCalendar = getCalendar("XNYS");

function parseClockMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return (h || 0) * 60 + (m || 0);
}

/**
 * Determines whether an intraday equity candle timestamp falls within the
 * exchange's regular trading session, accounting for US NYSE/NASDAQ holidays
 * and 13:00 ET early-close sessions (e.g., July 3, Black Friday, Dec 24).
 */
export function isRegularSessionCandle(
  timestampMs: number,
  targetTz: string,
  isIndia: boolean
): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: targetTz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(new Date(timestampMs));

    const year = parts.find((p) => p.type === "year")?.value || "1970";
    const month = parts.find((p) => p.type === "month")?.value || "01";
    const day = parts.find((p) => p.type === "day")?.value || "01";
    const hourStr = parts.find((p) => p.type === "hour")?.value || "0";
    const minStr = parts.find((p) => p.type === "minute")?.value || "0";
    const totalMins = parseInt(hourStr, 10) * 60 + parseInt(minStr, 10);

    if (isIndia) {
      // NSE regular session: 9:15 AM to 3:30 PM (555 to 930 mins)
      return totalMins >= 555 && totalMins <= 930;
    }

    const session = nyseCalendar.getSession(`${year}-${month}-${day}`);
    if (!session) {
      return false;
    }
    const openMins = parseClockMinutes(session.openLocal);
    const closeMins = parseClockMinutes(session.closeLocal);
    return totalMins >= openMins && totalMins <= closeMins;
  } catch {
    return true;
  }
}
