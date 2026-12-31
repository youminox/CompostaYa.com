"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  AMAZON_TAG_ES,
  buildAmazonUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
  type FeaturedAmazonProduct,
} from "@/lib/amazon";
import {
  fetchAmazonBatchES,
  fetchAmazonBundleES,
  formatAmazonFetchedAt,
  pickLiveProductFromBundle,
  type AmazonLiveItem,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

type ShowcaseProduct = ArticleProduct & {
  id?: string;
  guideSlug?: string;
};

interface AmazonLiveComparisonBlockProps {
  products: ShowcaseProduct[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  defaultView?: "cards" | "table";
  compactHomeMode?: boolean;
}

export default function AmazonLiveComparisonBlock({
  products,
  title = "Análisis de Modelos Recomendados en Amazon",
  subtitle,
  eyebrow,
  defaultView = "cards",
  compactHomeMode = false,
}: AmazonLiveComparisonBlockProps) {
  const [view, setView] = useState<"cards" | "table">(defaultView);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundleData, setBundleData] = useState<{
    items: Record<string, AmazonLiveItem>;
    searches: Record<string, AmazonLiveItem[]>;
    live: boolean;
  } | null>(null);
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, { dimensions: string[]; variations: AmazonVariationItem[] }>
  >({});
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("cya:region-change", onRegionChange);
    return () => window.removeEventListener("cya:region-change", onRegionChange);
  }, []);

  const queryFingerprint = useMemo(
    () =>
      products
        .map((p) => `${p.asinES || ""}:${p.queryES || ""}`)
        .join("|"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let cancelled = false;

    const asins = products.map((p) => p.asinES || "").filter(Boolean);
    const searchQueries = products
      .filter((p) => !p.asinES && p.queryES)
      .map((p) => p.queryES);

    fetchAmazonBatchES(asins, searchQueries).then((res) => {
      if (!cancelled) {
        setBundleData(res);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, queryFingerprint, products]);

  const resolvedList = useMemo(() => {
    return products.map((product) => {
      const picked =
        region === "ES"
          ? pickLiveProductFromBundle(bundleData, product.asinES, product.queryES)
          : { item: null, alternatives: [] };
      return {
        product,
        liveItem: picked.item,
        alternatives: picked.alternatives,
      };
    });
  }, [products, bundleData, region]);

  // Fetch GetVariations for first few resolved ASINs in table / home mode (deduplicated + cached)
  useEffect(() => {
    if (region !== "ES") return;
    const targetAsins = resolvedList
      .map((r) => r.liveItem?.asin)
      .filter((a): a is string => Boolean(a && !variationsByAsin[a]))
      .slice(0, 4);

    if (targetAsins.length === 0) return;
    let cancelled = false;

    Promise.all(
      targetAsins.map(async (asin) => {
        const vRes = await fetchAmazonBundleES({ variation_asin: asin });
        return { asin, vRes };
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<
        string,
        { dimensions: string[]; variations: AmazonVariationItem[] }
      > = {};
      for (const { asin, vRes } of entries) {
        next[asin] = {
          dimensions: vRes?.dimensions || [],
          variations: vRes?.variations || [],
        };
      }
      if (Object.keys(next).length > 0) {
        setVariationsByAsin((prev) => ({ ...prev, ...next }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, resolvedList, variationsByAsin]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return "";
    const firstIso = resolvedList.find((r) => r.liveItem?.fetched_at)?.liveItem
      ?.fetched_at;
    return formatAmazonFetchedAt(firstIso);
  }, [region, resolvedList]);

  if (products.length === 0) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-1.5">
          {eyebrow && (
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              {eyebrow}
            </p>
          )}
          <h2 className="ravel-h text-2xl sm:text-4xl text-[#100d0c]">{title}</h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-[#3d332e]">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Modo de visualización de productos"
            className="inline-flex rounded-full border border-[#d6c5b8] bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "cards"}
              onClick={() => setView("cards")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                view === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4f433c] hover:text-[#c8101a]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "table"}
              onClick={() => setView("table")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                view === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#4f433c] hover:text-[#c8101a]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>

          <button
            type="button"
            onClick={() => setUserAmazonRegion(region === "ES" ? "US" : "ES")}
            className="rounded-full border border-[#100d0c]/20 bg-white px-3 py-1.5 font-mono text-[10px] font-bold text-[#352d29] hover:border-[#c8101a] hover:text-[#c8101a] cursor-pointer"
            title="Cambiar tienda de Amazon entre España y USA/Latinoamérica"
          >
            {region === "ES" ? "🇪🇸 Amazon.es (EUR)" : "🌎 Amazon.com (US/Latam)"}
          </button>
        </div>
      </div>

      {view === "cards" ? (
        compactHomeMode ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {resolvedList.map(({ product, liveItem, alternatives }) => {
              const prodKey = product.id || product.name;
              const isESLive = region === "ES" && Boolean(liveItem);
              const varInfo = liveItem?.asin
                ? variationsByAsin[liveItem.asin]
                : undefined;
              const vars = varInfo?.variations || [];
              const selAsin = selectedVariants[prodKey];
              const activeVar =
                isESLive && selAsin
                  ? vars.find((v) => v.asin === selAsin) || null
                  : null;

              const img = isESLive
                ? activeVar?.image_url ||
                  liveItem?.image_large_url ||
                  liveItem?.image_medium_url ||
                  null
                : null;
              const price = isESLive
                ? activeVar?.price_display ?? liveItem?.price_display ?? null
                : null;
              const listPrice = isESLive
                ? activeVar?.list_price_display ??
                  liveItem?.list_price_display ??
                  null
                : null;
              const savings = isESLive
                ? activeVar?.savings_percentage ??
                  liveItem?.savings_percentage ??
                  null
                : null;
              const inStock = isESLive
                ? activeVar
                  ? activeVar.in_stock
                  : Boolean(liveItem?.in_stock)
                : false;
              const outOfStock = isESLive
                ? activeVar
                  ? activeVar.is_out_of_stock
                  : Boolean(liveItem?.is_out_of_stock)
                : false;
              const ctaUrl =
                isESLive &&
                (activeVar?.detail_page_url || liveItem?.detail_page_url)
                  ? (activeVar?.detail_page_url || liveItem?.detail_page_url)!
                  : buildAmazonUrl(
                      {
                        asinES: activeVar?.asin || liveItem?.asin || product.asinES,
                        asinUS: product.asinUS,
                        queryES: product.queryES,
                        queryUS: product.queryUS,
                      },
                      region
                    );
              const firstAlt = isESLive
                ? alternatives.find((a) => a.in_stock && !a.is_out_of_stock)
                : undefined;
              const featured = product as FeaturedAmazonProduct;

              return (
                <div
                  key={prodKey}
                  className="cya-card flex flex-col justify-between rounded-3xl border border-[#d6c5b8] bg-white p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      {product.badge && (
                        <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                          {product.badge}
                        </span>
                      )}
                      {isESLive && inStock && !outOfStock && (
                        <span className="rounded-full bg-[#14532d]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#14532d]">
                          ✓ En stock
                        </span>
                      )}
                    </div>

                    {img && (
                      <a
                        href={ctaUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="mt-3 flex h-40 w-full items-center justify-center rounded-2xl border border-[#ece0d8] bg-white p-3"
                      >
                        <img
                          src={img}
                          alt={activeVar?.title || liveItem?.title || product.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </a>
                    )}

                    <h3 className="mt-3 text-base font-black leading-snug text-[#100d0c]">
                      {product.name}
                    </h3>
                    {product.capacity && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#7a4a00]">
                        {product.capacity}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c] line-clamp-2">
                      {product.bestFor}
                    </p>

                    {isESLive && vars.length > 1 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {vars.slice(0, 3).map((v) => {
                          const active =
                            (activeVar?.asin || liveItem?.asin) === v.asin;
                          return (
                            <button
                              key={v.asin}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [prodKey]: v.asin,
                                }))
                              }
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                active
                                  ? "border-[#100d0c] bg-[#100d0c] text-white"
                                  : "border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c]"
                              }`}
                            >
                              {v.label.slice(0, 18)}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {outOfStock && (
                      <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-900">
                        <p className="font-bold">⚠️ Temporalmente sin stock</p>
                        {firstAlt && (
                          <a
                            href={
                              firstAlt.detail_page_url ||
                              `https://www.amazon.es/dp/${firstAlt.asin}?tag=${AMAZON_TAG_ES}`
                            }
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="mt-1 block font-bold text-[#14532d] underline"
                          >
                            Ver alternativa en stock
                            {firstAlt.price_display
                              ? ` (${firstAlt.price_display})`
                              : ""} →
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-[#ece0d8] pt-3">
                    {price && (
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="font-mono text-xl font-black text-[#100d0c]">
                          {price}
                        </span>
                        {listPrice && listPrice !== price && (
                          <span className="font-mono text-[11px] text-[#6a5b52] line-through">
                            {listPrice}
                          </span>
                        )}
                        {typeof savings === "number" && savings > 0 && (
                          <span className="rounded-full bg-[#14532d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            -{savings}%
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <a
                        href={ctaUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                      >
                        <span>
                          {price
                            ? "Ver en Amazon.es"
                            : region === "ES"
                            ? "Consultar en Amazon.es"
                            : "Ver en Amazon.com"}
                        </span>
                      </a>
                      {featured.guideSlug && (
                        <Link
                          href={featured.guideSlug}
                          className="text-center text-[11px] font-bold text-[#14532d] hover:underline"
                        >
                          Leer análisis técnico →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-5">
            {resolvedList.map(({ product, liveItem, alternatives }, idx) => {
              const varInfo = liveItem?.asin
                ? variationsByAsin[liveItem.asin]
                : undefined;
              return (
                <AmazonProductCard
                  key={`${product.name}-${idx}`}
                  product={product}
                  rank={products.length > 1 ? idx + 1 : undefined}
                  prefetchedItem={liveItem}
                  prefetchedAlternatives={alternatives}
                  prefetchedVariations={varInfo?.variations}
                  prefetchedDimensions={varInfo?.dimensions}
                  skipAutoFetch
                />
              );
            })}
          </div>
        )
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#d6c5b8] bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#100d0c] text-[#ece0d8]">
                <th className="px-4 py-3.5 font-bold">Modelo</th>
                <th className="px-4 py-3.5 font-bold">Capacidad / Uso ideal</th>
                <th className="px-4 py-3.5 font-bold">
                  {region === "ES" ? "Precio Amazon.es" : "Tienda Amazon.com"}
                </th>
                <th className="px-4 py-3.5 font-bold">Disponibilidad</th>
                <th className="px-4 py-3.5 text-right font-bold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece0d8]">
              {resolvedList.map(({ product, liveItem, alternatives }, idx) => {
                const prodKey = product.id || `${product.name}-${idx}`;
                const isESLive = region === "ES" && Boolean(liveItem);
                const varInfo = liveItem?.asin
                  ? variationsByAsin[liveItem.asin]
                  : undefined;
                const vars = varInfo?.variations || [];
                const selAsin = selectedVariants[prodKey];
                const activeVar =
                  isESLive && selAsin
                    ? vars.find((v) => v.asin === selAsin) || null
                    : null;

                const img = isESLive
                  ? activeVar?.image_url ||
                    liveItem?.image_medium_url ||
                    liveItem?.image_large_url ||
                    null
                  : null;
                const price = isESLive
                  ? activeVar?.price_display ?? liveItem?.price_display ?? null
                  : null;
                const listPrice = isESLive
                  ? activeVar?.list_price_display ??
                    liveItem?.list_price_display ??
                    null
                  : null;
                const savings = isESLive
                  ? activeVar?.savings_percentage ??
                    liveItem?.savings_percentage ??
                    null
                  : null;
                const inStock = isESLive
                  ? activeVar
                    ? activeVar.in_stock
                    : Boolean(liveItem?.in_stock)
                  : false;
                const outOfStock = isESLive
                  ? activeVar
                    ? activeVar.is_out_of_stock
                    : Boolean(liveItem?.is_out_of_stock)
                  : false;
                const ctaUrl =
                  isESLive &&
                  (activeVar?.detail_page_url || liveItem?.detail_page_url)
                    ? (activeVar?.detail_page_url || liveItem?.detail_page_url)!
                    : buildAmazonUrl(
                        {
                          asinES:
                            activeVar?.asin || liveItem?.asin || product.asinES,
                          asinUS: product.asinUS,
                          queryES: product.queryES,
                          queryUS: product.queryUS,
                        },
                        region
                      );
                const firstAlt = isESLive
                  ? alternatives.find((a) => a.in_stock && !a.is_out_of_stock)
                  : undefined;

                return (
                  <tr key={prodKey} className="hover:bg-[#f5ede7]/55 align-middle">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {img && (
                          <a
                            href={ctaUrl}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#d6c5b8] bg-white p-1"
                          >
                            <img
                              src={img}
                              alt={product.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </a>
                        )}
                        <div className="min-w-0">
                          {product.badge && (
                            <span className="inline-block rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                              {product.badge}
                            </span>
                          )}
                          <p className="mt-0.5 font-black text-[#100d0c]">
                            {product.name}
                          </p>
                          {isESLive && vars.length > 1 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {vars.slice(0, 4).map((v) => {
                                const active =
                                  (activeVar?.asin || liveItem?.asin) === v.asin;
                                return (
                                  <button
                                    key={v.asin}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVariants((prev) => ({
                                        ...prev,
                                        [prodKey]: v.asin,
                                      }))
                                    }
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                      active
                                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                                        : "border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c]"
                                    }`}
                                  >
                                    {v.label.slice(0, 20)}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-[#352d29]">
                      {product.capacity && (
                        <p className="font-extrabold text-[#100d0c]">
                          {product.capacity}
                        </p>
                      )}
                      <p className="mt-0.5 text-[#5d4f47] line-clamp-2">
                        {product.bestFor}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {price ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-base font-black text-[#100d0c]">
                              {price}
                            </span>
                            {typeof savings === "number" && savings > 0 && (
                              <span className="rounded-full bg-[#14532d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                -{savings}%
                              </span>
                            )}
                          </div>
                          {listPrice && listPrice !== price && (
                            <p className="font-mono text-[11px] text-[#6a5b52] line-through">
                              {listPrice}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-[#6a5b52]">
                          {region === "ES"
                            ? "Ver precio actual"
                            : "Consultar en Amazon.com"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      {isESLive && inStock && !outOfStock ? (
                        <span className="inline-flex rounded-full bg-[#14532d]/12 px-2.5 py-1 font-mono text-[11px] font-bold text-[#14532d]">
                          ✓ En stock
                        </span>
                      ) : outOfStock ? (
                        <div className="space-y-1">
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-900">
                            ⚠️ Temporalmente sin stock
                          </span>
                          {firstAlt && (
                            <a
                              href={
                                firstAlt.detail_page_url ||
                                `https://www.amazon.es/dp/${firstAlt.asin}?tag=${AMAZON_TAG_ES}`
                              }
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="block text-[11px] font-bold text-[#14532d] underline"
                            >
                              Alternativa en stock
                              {firstAlt.price_display
                                ? ` (${firstAlt.price_display})`
                                : ""}
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-[#6a5b52]">
                          En tienda oficial
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <a
                        href={ctaUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-full bg-[#c8101a] px-4 py-2 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                      >
                        Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {region === "ES" && latestFetchedAt && (
        <p className="text-[11px] text-[#5d4f47]">
          Precios y disponibilidad oficiales de Amazon.es consultados el{" "}
          {latestFetchedAt} (CET). Sujetos a cambios en el momento de la compra.
        </p>
      )}
    </div>
  );
}
