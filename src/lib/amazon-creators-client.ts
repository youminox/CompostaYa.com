import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariationItem {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action?: string;
  country: string;
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry {
  data: AmazonBundleResponse;
  ts: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightCache = new Map<string, Promise<AmazonBundleResponse | null>>();

function normalizeRequest(req: AmazonBundleRequest) {
  const asins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const search_queries = Array.from(
    new Set(
      (req.search_queries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const rawVar = String(req.variation_asin || "").trim().toUpperCase();
  const variation_asin = ASIN_RE.test(rawVar) ? rawVar : "";

  return { asins, search_queries, variation_asin };
}

function makeCacheKey(norm: ReturnType<typeof normalizeRequest>): string {
  return JSON.stringify([norm.asins, norm.search_queries, norm.variation_asin]);
}

export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse | null> {
  if (typeof window === "undefined") return null;

  const norm = normalizeRequest(req);
  if (
    norm.asins.length === 0 &&
    norm.search_queries.length === 0 &&
    !norm.variation_asin
  ) {
    return null;
  }

  const key = makeCacheKey(norm);
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const pending = inFlightCache.get(key);
  if (pending) {
    return pending;
  }

  const promise = (async (): Promise<AmazonBundleResponse | null> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins: norm.asins,
          search_queries: norm.search_queries,
          ...(norm.variation_asin ? { variation_asin: norm.variation_asin } : {}),
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json().catch(() => null)) as AmazonBundleResponse | null;
      if (!json || !json.ok) return null;

      const normalized: AmazonBundleResponse = {
        ok: true,
        action: json.action || "bundle",
        country: json.country || "ES",
        partner_tag: json.partner_tag || AMAZON_TAG_ES,
        live: Boolean(json.live),
        reason: json.reason,
        items: json.items && typeof json.items === "object" ? json.items : {},
        searches: json.searches && typeof json.searches === "object" ? json.searches : {},
        dimensions: Array.isArray(json.dimensions) ? json.dimensions : [],
        variations: Array.isArray(json.variations) ? json.variations : [],
      };

      responseCache.set(key, { data: normalized, ts: Date.now() });
      return normalized;
    } catch {
      return null;
    } finally {
      inFlightCache.delete(key);
    }
  })();

  inFlightCache.set(key, promise);
  return promise;
}

export async function fetchAmazonBatchES(
  asins: string[],
  searchQueries: string[]
): Promise<{
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  live: boolean;
}> {
  const cleanAsins = Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(searchQueries.map((q) => String(q || "").trim()).filter(Boolean))
  );

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let live = false;

  const queryChunks: string[][] = [];
  for (let i = 0; i < cleanQueries.length; i += 6) {
    queryChunks.push(cleanQueries.slice(i, i + 6));
  }
  if (queryChunks.length === 0 && cleanAsins.length > 0) {
    queryChunks.push([]);
  }

  const results = await Promise.all(
    queryChunks.map((chunk, idx) =>
      fetchAmazonBundleES({
        asins: idx === 0 ? cleanAsins.slice(0, 10) : [],
        search_queries: chunk,
      })
    )
  );

  for (const res of results) {
    if (!res) continue;
    if (res.live) live = true;
    Object.assign(items, res.items);
    Object.assign(searches, res.searches);
  }

  return { items, searches, live };
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return "";
  }
}

export function pickLiveProductFromBundle(
  bundle: { items: Record<string, AmazonLiveItem>; searches: Record<string, AmazonLiveItem[]> } | null,
  asinES?: string,
  queryES?: string
): { item: AmazonLiveItem | null; alternatives: AmazonLiveItem[] } {
  if (!bundle) return { item: null, alternatives: [] };

  const cleanAsin = asinES ? asinES.trim().toUpperCase() : "";
  const cleanQuery = queryES ? queryES.trim() : "";
  const searchResults = cleanQuery && Array.isArray(bundle.searches[cleanQuery])
    ? bundle.searches[cleanQuery]
    : [];

  if (cleanAsin && bundle.items[cleanAsin]) {
    const item = bundle.items[cleanAsin];
    const alternatives = searchResults.filter(
      (r) => r.asin !== item.asin && r.in_stock && !r.is_out_of_stock
    );
    return { item, alternatives };
  }

  if (searchResults.length > 0) {
    const primary = searchResults[0];
    const alternatives = searchResults
      .slice(1)
      .filter((r) => r.asin !== primary.asin && r.in_stock && !r.is_out_of_stock);
    return { item: primary, alternatives };
  }

  return { item: null, alternatives: [] };
}
