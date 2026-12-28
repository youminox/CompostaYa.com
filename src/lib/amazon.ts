export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonLinkTarget {
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
}

const REGION_STORAGE_KEY = "compostaya_amazon_region";

export function buildAmazonUrl(target: AmazonLinkTarget, region: AmazonStoreRegion): string {
  if (region === "ES") {
    if (target.asinES) {
      return `https://www.amazon.es/dp/${target.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(target.queryES)}&tag=${AMAZON_TAG_ES}`;
  }

  if (target.asinUS) {
    return `https://www.amazon.com/dp/${target.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(target.queryUS)}&tag=${AMAZON_TAG_US}`;
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === "ES" || saved === "US") return saved;
  } catch {
    // ignore storage errors
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function setUserAmazonRegion(region: AmazonStoreRegion): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REGION_STORAGE_KEY, region);
    window.dispatchEvent(new CustomEvent("cya:region-change", { detail: region }));
  } catch {
    // ignore storage errors
  }
}
