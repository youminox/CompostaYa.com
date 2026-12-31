"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_TAG_ES,
  buildAmazonUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  formatAmazonFetchedAt,
  pickLiveProductFromBundle,
  type AmazonLiveItem,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

export interface AmazonProductCardProps {
  product: ArticleProduct;
  rank?: number;
  prefetchedItem?: AmazonLiveItem | null;
  prefetchedAlternatives?: AmazonLiveItem[];
  prefetchedVariations?: AmazonVariationItem[];
  prefetchedDimensions?: string[];
  skipAutoFetch?: boolean;
}

export default function AmazonProductCard({
  product,
  rank,
  prefetchedItem,
  prefetchedAlternatives,
  prefetchedVariations,
  prefetchedDimensions,
  skipAutoFetch = false,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveItem, setLiveItem] = useState<AmazonLiveItem | null>(
    prefetchedItem ?? null
  );
  const [alternatives, setAlternatives] = useState<AmazonLiveItem[]>(
    prefetchedAlternatives ?? []
  );
  const [variations, setVariations] = useState<AmazonVariationItem[]>(
    prefetchedVariations ?? []
  );
  const [dimensions, setDimensions] = useState<string[]>(
    prefetchedDimensions ?? []
  );
  const [selectedVariantAsin, setSelectedVariantAsin] = useState<string | null>(
    null
  );

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("cya:region-change", onRegionChange);
    return () => window.removeEventListener("cya:region-change", onRegionChange);
  }, []);

  useEffect(() => {
    if (prefetchedItem !== undefined) {
      setLiveItem(prefetchedItem);
    }
  }, [prefetchedItem]);

  useEffect(() => {
    if (prefetchedAlternatives !== undefined) {
      setAlternatives(prefetchedAlternatives);
    }
  }, [prefetchedAlternatives]);

  useEffect(() => {
    if (prefetchedVariations !== undefined) {
      setVariations(prefetchedVariations);
    }
  }, [prefetchedVariations]);

  useEffect(() => {
    if (prefetchedDimensions !== undefined) {
      setDimensions(prefetchedDimensions);
    }
  }, [prefetchedDimensions]);

  useEffect(() => {
    if (region !== "ES" || skipAutoFetch) return;
    let cancelled = false;

    const load = async () => {
      const asins = product.asinES ? [product.asinES] : [];
      const searchQueries =
        !product.asinES && product.queryES ? [product.queryES] : [];
      const bundle = await fetchAmazonBundleES({
        asins,
        search_queries: searchQueries,
        variation_asin: product.asinES || undefined,
      });
      if (cancelled || !bundle || !bundle.live) return;

      const picked = pickLiveProductFromBundle(
        bundle,
        product.asinES,
        product.queryES
      );
      if (picked.item) {
        setLiveItem(picked.item);
      }
      if (picked.alternatives.length > 0) {
        setAlternatives(picked.alternatives);
      }
      if (bundle.variations.length > 0) {
        setVariations(bundle.variations);
        setDimensions(bundle.dimensions);
      }

      // If main item was resolved by ASIN and is out of stock, fetch alternatives via SearchItems
      if (
        picked.item?.is_out_of_stock &&
        picked.alternatives.length === 0 &&
        product.queryES
      ) {
        const altBundle = await fetchAmazonBundleES({
          search_queries: [product.queryES],
        });
        if (!cancelled && altBundle?.live) {
          const altList = (altBundle.searches[product.queryES.trim()] || []).filter(
            (r) => r.asin !== picked.item?.asin && r.in_stock && !r.is_out_of_stock
          );
          if (altList.length > 0) setAlternatives(altList);
        }
      }

      // If resolved via SearchItems (no manual ASIN), fetch GetVariations for capacity/format options
      if (
        !product.asinES &&
        picked.item?.asin &&
        bundle.variations.length === 0
      ) {
        const varBundle = await fetchAmazonBundleES({
          variation_asin: picked.item.asin,
        });
        if (!cancelled && varBundle && varBundle.variations.length > 1) {
          setVariations(varBundle.variations);
          setDimensions(varBundle.dimensions);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [region, skipAutoFetch, product.asinES, product.queryES]);

  // Also fetch variations when prefetchedItem arrives in ES (from comparison block)
  useEffect(() => {
    if (
      region !== "ES" ||
      !skipAutoFetch ||
      !liveItem?.asin ||
      variations.length > 0
    ) {
      return;
    }
    let cancelled = false;
    fetchAmazonBundleES({ variation_asin: liveItem.asin }).then((varBundle) => {
      if (!cancelled && varBundle && varBundle.variations.length > 1) {
        setVariations(varBundle.variations);
        setDimensions(varBundle.dimensions);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [region, skipAutoFetch, liveItem?.asin, variations.length]);

  const isESLive = region === "ES" && Boolean(liveItem);
  const activeVariant =
    isESLive && selectedVariantAsin
      ? variations.find((v) => v.asin === selectedVariantAsin) || null
      : null;

  const displayImage = isESLive
    ? activeVariant?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null
    : null;

  const displayPrice = isESLive
    ? activeVariant?.price_display ?? liveItem?.price_display ?? null
    : null;

  const displayListPrice = isESLive
    ? activeVariant?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;

  const displaySavings = isESLive
    ? activeVariant?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;

  const displayInStock = isESLive
    ? activeVariant
      ? activeVariant.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const displayOutOfStock = isESLive
    ? activeVariant
      ? activeVariant.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const activeAsinES =
    activeVariant?.asin || liveItem?.asin || product.asinES || undefined;

  const directAmazonUrl =
    isESLive && (activeVariant?.detail_page_url || liveItem?.detail_page_url)
      ? (activeVariant?.detail_page_url || liveItem?.detail_page_url)!
      : buildAmazonUrl(
          {
            asinES: activeAsinES,
            asinUS: product.asinUS,
            queryES: product.queryES,
            queryUS: product.queryUS,
          },
          region
        );

  const fetchedAtLabel = isESLive
    ? formatAmazonFetchedAt(liveItem?.fetched_at)
    : "";

  const inStockAlternatives = isESLive
    ? alternatives.filter((alt) => alt.in_stock && !alt.is_out_of_stock).slice(0, 2)
    : [];

  return (
    <div className="cya-card rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-6 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {displayImage && (
          <a
            href={directAmazonUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="group mx-auto flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#d6c5b8] bg-white p-3 shadow-xs transition-transform hover:scale-[1.02] sm:mx-0 sm:h-40 sm:w-40"
            aria-label={`Ver ${product.name} en Amazon.es`}
          >
            <img
              src={displayImage}
              alt={activeVariant?.title || liveItem?.title || product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </a>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rank === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                    #{rank}
                  </span>
                )}
                {product.badge && (
                  <span className="rounded-full bg-[#c8101a]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {!displayPrice && product.priceRange && (
                  <span className="rounded-full bg-[#100d0c]/8 px-3 py-1 font-mono text-[11px] font-bold text-[#100d0c]">
                    {product.priceRange}
                  </span>
                )}
                {isESLive && displayInStock && !displayOutOfStock && (
                  <span className="rounded-full bg-[#14532d]/12 px-2.5 py-1 font-mono text-[11px] font-bold text-[#14532d]">
                    ✓ En stock
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#100d0c]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#7a4a00]">
                Ideal para: {product.bestFor}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              {displayPrice && (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-2xl font-black tracking-tight text-[#100d0c]">
                    {displayPrice}
                  </span>
                  {displayListPrice && displayListPrice !== displayPrice && (
                    <span className="font-mono text-xs text-[#6a5b52] line-through">
                      {displayListPrice}
                    </span>
                  )}
                  {typeof displaySavings === "number" && displaySavings > 0 && (
                    <span className="rounded-full bg-[#14532d] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      -{displaySavings}%
                    </span>
                  )}
                </div>
              )}

              <a
                href={directAmazonUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c8101a] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#a90c15] hover:scale-[1.02] transition-all"
              >
                <span>{displayPrice ? "Comprar en Amazon" : "Ver en Amazon"}</span>
                <span className="rounded-full bg-black/20 px-2 py-0.5 font-mono text-[10px] font-bold">
                  {region === "ES" ? "Amazon.es" : "Amazon.com"}
                </span>
              </a>
            </div>
          </div>

          {/* Out-of-stock amber alert + in-stock alternatives via SearchItems */}
          {displayOutOfStock && (
            <div className="mt-3 rounded-2xl border border-amber-400/70 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-bold text-amber-900">
                ⚠️ Temporalmente sin stock en Amazon.es
              </p>
              {inStockAlternatives.length > 0 ? (
                <div className="mt-2.5 space-y-2">
                  <p className="text-[11px] font-semibold text-amber-800">
                    Alternativas equivalentes disponibles ahora mismo en stock:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {inStockAlternatives.map((alt) => {
                      const altUrl =
                        alt.detail_page_url ||
                        `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
                      return (
                        <a
                          key={alt.asin}
                          href={altUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="flex items-center gap-2.5 rounded-xl border border-amber-300/80 bg-white p-2 hover:border-[#c8101a] transition-colors"
                        >
                          {(alt.image_medium_url || alt.image_large_url) && (
                            <img
                              src={(alt.image_medium_url || alt.image_large_url)!}
                              alt={alt.title || product.name}
                              loading="lazy"
                              className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-0.5"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-[11px] font-bold text-[#100d0c]">
                              {alt.title || "Alternativa en stock"}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              {alt.price_display && (
                                <span className="font-mono text-xs font-black text-[#14532d]">
                                  {alt.price_display}
                                </span>
                              )}
                              <span className="font-mono text-[10px] font-bold text-[#14532d]">
                                ✓ En stock
                              </span>
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-amber-800">
                  Puedes comprobar reposición o vendedores externos directamente en Amazon.es.
                </p>
              )}
            </div>
          )}

          {/* GetVariations interactive selector (capacities / formats) */}
          {isESLive && variations.length > 1 && (
            <div className="mt-3 rounded-2xl border border-[#d6c5b8] bg-white/90 p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#6a5b52]">
                {dimensions.length > 0
                  ? `Formatos / Variantes (${dimensions.join(" · ")})`
                  : "Capacidades y formatos disponibles en Amazon.es"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((variant) => {
                  const isSelected =
                    (activeVariant?.asin || liveItem?.asin) === variant.asin;
                  return (
                    <button
                      key={variant.asin}
                      type="button"
                      onClick={() => setSelectedVariantAsin(variant.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#d6c5b8] bg-[#f5ede7] text-[#100d0c] hover:border-[#c8101a]"
                      } ${variant.is_out_of_stock ? "opacity-60" : ""}`}
                    >
                      <span className="max-w-[140px] truncate">{variant.label}</span>
                      {variant.price_display && (
                        <span
                          className={`font-mono text-[10px] ${
                            isSelected ? "text-[#86efac]" : "text-[#14532d]"
                          }`}
                        >
                          {variant.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {(product.capacity || product.method || product.cycleTime) && (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {product.capacity && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Capacidad / Spec</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.capacity}</p>
            </div>
          )}
          {product.method && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Sistema / Tecnología</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.method}</p>
            </div>
          )}
          {product.cycleTime && (
            <div className="rounded-2xl bg-white/80 px-3.5 py-2.5 border border-[#d6c5b8]/70">
              <p className="font-mono text-[10px] uppercase text-[#6a5b52]">Ciclo / Rendimiento</p>
              <p className="text-xs font-extrabold text-[#100d0c]">{product.cycleTime}</p>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#251f1c]">{product.analysis}</p>

      {product.keySpecs.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <li
              key={idx}
              className="rounded-full border border-[#d6c5b8] bg-white px-3 py-1 text-xs font-semibold text-[#332a25]"
            >
              {spec}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#14532d]/[0.07] border border-[#14532d]/15 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#14532d]">
            Puntos Fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] text-[#1a1614]">
            {product.pros.map((pro, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-black text-[#14532d]">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-[#c8101a]/[0.05] border border-[#c8101a]/15 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A Tener en Cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] text-[#1a1614]">
            {product.cons.map((con, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d6c5b8] pt-4">
        <span className="text-[11px] leading-snug text-[#5d4f47]">
          {isESLive && fetchedAtLabel
            ? `Precio y disponibilidad consultados el ${fetchedAtLabel} (CET) en Amazon.es. Sujetos a cambios.`
            : "Disponibilidad y precio actualizados en tienda oficial Amazon."}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <AmazonButton
            target={{
              asinES: activeAsinES,
              asinUS: product.asinUS,
              queryES: product.queryES,
              queryUS: product.queryUS,
            }}
            label="Comprobar disponibilidad en Amazon"
            showRegionToggle
          />
          {!isESLive && region === "US" && (
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className="hidden"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </div>
  );
}
