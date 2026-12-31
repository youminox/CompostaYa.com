"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonLinkTarget,
  type AmazonStoreRegion,
} from "@/lib/amazon";

export default function AmazonButton({
  target,
  label = "Ver precio en Amazon",
  className = "",
  showRegionToggle = false,
}: {
  target: AmazonLinkTarget;
  label?: string;
  className?: string;
  showRegionToggle?: boolean;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("cya:region-change", onRegionChange);
    return () => window.removeEventListener("cya:region-change", onRegionChange);
  }, []);

  const href = buildAmazonUrl(target, region);
  const storeTag = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <a
        href={href}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className={
          className ||
          "inline-flex items-center justify-center gap-2 rounded-full bg-[#c8101a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#a90c15] hover:scale-[1.02] transition-all"
        }
      >
        <span>{label}</span>
        <span className="rounded-full bg-black/20 px-2 py-0.5 font-mono text-[10px] font-bold">
          {storeTag}
        </span>
      </a>
      {showRegionToggle && (
        <button
          type="button"
          onClick={() => setUserAmazonRegion(region === "ES" ? "US" : "ES")}
          className="rounded-full border border-[#100d0c]/20 bg-white px-3 py-1.5 font-mono text-[10px] font-bold text-[#352d29] hover:border-[#c8101a] hover:text-[#c8101a] cursor-pointer"
          title="Cambiar tienda de Amazon entre España y USA/Latinoamérica"
        >
          Cambiar a {region === "ES" ? "USA/Latam" : "España"}
        </button>
      )}
    </div>
  );
}
