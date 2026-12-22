const THEME_GRADIENTS: Record<string, [string, string]> = {
  ocean: ["#2563eb", "#4f46e5"],
  emerald: ["#059669", "#0d9488"],
  violet: ["#7c3aed", "#9333ea"],
  sunset: ["#ea580c", "#e11d48"],
  sky: ["#0284c7", "#0891b2"],
};

function buildFaviconDataUrl(from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${from}" />
        <stop offset="100%" stop-color="${to}" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#g)" />
    <path d="M32 18L13 27l19 9 19-9-19-9Z" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M19 30.5V40c0 2.5 5.8 6 13 6s13-3.5 13-6v-9.5" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M51 27v11" stroke="#fff" stroke-width="3.2" stroke-linecap="round" />
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function applyThemeFavicon(theme?: string | null): void {
  const key = theme && theme in THEME_GRADIENTS ? theme : "ocean";
  const [from, to] = THEME_GRADIENTS[key];

  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/svg+xml";
  link.href = buildFaviconDataUrl(from, to);
}

export function initDynamicFavicon(): () => void {
  const sync = () => {
    const theme =
      document.documentElement.getAttribute("data-theme") ??
      window.localStorage.getItem("educrm_theme");
    applyThemeFavicon(theme);
  };

  sync();

  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observer.disconnect();
}
