export function formatUZS(value: string | number): string {
  const num = typeof value === "string" ? Number.parseFloat(value) : value;
  if (Number.isNaN(num)) return "0 so'm";

  return `${new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace(/,/g, " ")} so'm`;
}
