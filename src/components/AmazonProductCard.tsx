import AmazonButton from "@/components/AmazonButton";
import type { ArticleProduct } from "@/lib/types";

export default function AmazonProductCard({
  product,
  rank,
}: {
  product: ArticleProduct;
  rank?: number;
}) {
  return (
    <div className="cya-card rounded-3xl border border-[#d6c5b8] bg-[#f5ede7] p-6 sm:p-7">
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
            {product.priceRange && (
              <span className="rounded-full bg-[#100d0c]/8 px-3 py-1 font-mono text-[11px] font-bold text-[#100d0c]">
                {product.priceRange}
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

        <AmazonButton
          target={{
            asinES: product.asinES,
            asinUS: product.asinUS,
            queryES: product.queryES,
            queryUS: product.queryUS,
          }}
          label="Ver en Amazon"
        />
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
        <span className="text-xs text-[#5d4f47]">
          Disponibilidad y precio actualizados en tienda oficial Amazon
        </span>
        <AmazonButton
          target={{
            asinES: product.asinES,
            asinUS: product.asinUS,
            queryES: product.queryES,
            queryUS: product.queryUS,
          }}
          label="Comprobar disponibilidad en Amazon"
          showRegionToggle
        />
      </div>
    </div>
  );
}
