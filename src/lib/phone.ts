export function normalizeMalaysiaPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("01")) digits = `6${digits}`;
  if (digits.startsWith("60")) return digits;
  return digits;
}
