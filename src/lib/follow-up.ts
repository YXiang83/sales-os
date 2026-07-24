export type Cadence = "COLD_D1" | "COLD_D3" | "COLD_D5" | "HOT_5H" | "SPECIFIC_DATE";

function at(date: Date, days: number, hour: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  next.setHours(hour, 0, 0, 0);
  return next;
}

export function clampBusinessHours(date: Date) {
  const result = new Date(date);
  const hour = result.getHours();
  if (hour >= 21) return at(result, 1, 9);
  if (hour < 9) {
    result.setHours(9, 0, 0, 0);
    return result;
  }
  return result;
}

export function calculateFollowUp(kind: Cadence, now = new Date(), specific?: Date) {
  if (kind === "SPECIFIC_DATE") return specific ? clampBusinessHours(specific) : null;
  if (kind === "COLD_D1") return at(now, 1, 10);
  if (kind === "COLD_D3") return at(now, 2, 10);
  if (kind === "COLD_D5") return at(now, 2, 11);
  return clampBusinessHours(new Date(now.getTime() + 5 * 60 * 60 * 1000));
}

export function nextColdPurpose(messageId: string) {
  if (messageId.includes("OPEN-HOOK")) return "NR-D1";
  if (messageId.includes("NR-D1")) return "NR-D3";
  if (messageId.includes("NR-D3")) return "NR-D5";
  return null;
}
