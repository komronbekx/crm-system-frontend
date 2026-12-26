export function formatUzPhone(raw: string): string {
  const digitsOnly = raw.replace(/\D/g, "");
  const local = digitsOnly.startsWith("998")
    ? digitsOnly.slice(3, 12)
    : digitsOnly.slice(0, 9);

  if (!local.length) return "+998 ";
  if (local.length <= 2) return `+998 ${local}`;
  if (local.length <= 5) return `+998 ${local.slice(0, 2)} ${local.slice(2)}`;
  if (local.length <= 7) {
    return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
  }
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
}

export function normalizeUzPhone(formatted: string): string {
  const digitsOnly = formatted.replace(/\D/g, "");
  const local = digitsOnly.startsWith("998")
    ? digitsOnly.slice(3, 12)
    : digitsOnly.slice(0, 9);
  return local.length ? `+998${local}` : "";
}

export function isValidUzPhone(value: string): boolean {
  return /^\+998\d{9}$/.test(normalizeUzPhone(value));
}
