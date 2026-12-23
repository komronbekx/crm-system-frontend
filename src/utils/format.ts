type FormatLang = "uz" | "ru" | "en";

const CURRENCY_LABELS: Record<FormatLang, string> = {
  uz: "so'm",
  ru: "сум",
  en: "UZS",
};

function getCurrentLang(): FormatLang {
  if (typeof window === "undefined") return "uz";
  const saved = window.localStorage.getItem("educrm_lang");
  if (saved === "ru" || saved === "en" || saved === "uz") return saved;
  return "uz";
}

export function formatUZS(value: string | number, lang?: FormatLang): string {
  const unit = CURRENCY_LABELS[lang ?? getCurrentLang()];
  const num = typeof value === "string" ? Number.parseFloat(value) : value;
  if (Number.isNaN(num)) return `0 ${unit}`;

  return `${new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace(/,/g, " ")} ${unit}`;
}
