import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description:
    "Conoce cómo investigamos, comparamos y evaluamos compostadoras eléctricas, giratorias, vermicompostadoras, sistemas Bokashi y biotrituradoras en CompostaYa.com.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-8">
        <div className="rounded-[2.25rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-11">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#14532d]">
            Metodología Editorial E-E-A-T
          </p>
          <h1 className="ravel-h mt-3 text-4xl sm:text-5xl text-[#100d0c]">
            Sobre {SITE_NAME}.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#2c2420]">
            <strong>{SITE_DOMAIN}</strong> es una plataforma independiente en español propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline decoration-[#c8101a]">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicada a ayudar a hogares de España y Latinoamérica a transformar sus residuos orgánicos en compost y humus de calidad sin malos olores, plagas ni compras equivocadas.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-5">
          <h2 className="ravel-h text-2xl sm:text-3xl text-[#100d0c]">
            Cómo investigamos y evaluamos cada producto.
          </h2>
          <p className="text-[15px] leading-relaxed text-[#251f1c]">
            El mercado del compostaje doméstico mezcla equipos sobresalientes con contenedores de plástico frágil que se deforman al primer verano o recicladores eléctricos con recambios de carbón muy costosos. Antes de recomendar cualquier modelo en Amazon, aplicamos seis criterios técnicos verificables:
          </p>
          <ul className="space-y-3 text-sm sm:text-base text-[#251f1c]">
            <li><strong>1. Capacidad real útil vs volumen declarado:</strong> medimos el volumen neto aprovechable descontando cámaras de aireación, bandejas recolectoras de lixiviado o zonas muertas.</li>
            <li><strong>2. Control de olores y plagas:</strong> evaluamos cierres herméticos, rejillas anti-roedores, ventilación cruzada y coste anual real de filtros de carbón activo o salvado Bokashi.</li>
            <li><strong>3. Materiales y resistencia UV/térmica:</strong> comprobamos grosor de pared, espuma térmica aislante (Thermolen/polietileno), acero galvanizado o polipropileno reciclado estabilizado frente al sol.</li>
            <li><strong>4. Ergonomía y cosecha de abono:</strong> analizamos si el equipo facilita el volteo, el drenaje del lixiviado y la extracción del compost maduro sin desmontar toda la estructura.</li>
            <li><strong>5. Disponibilidad real en España y América:</strong> contrastamos catálogo vigente tanto en Amazon.es como en Amazon.com para que cada recomendación sea comprable hoy.</li>
            <li><strong>6. Honestidad en pros y contras:</strong> detallamos cuándo un sistema NO te conviene (por ejemplo, cuándo un deshidratador eléctrico produce pre-compost seco en lugar de compost microbiano vivo).</li>
          </ul>
        </div>

        <div className="rounded-[2rem] bg-[#100d0c] p-7 sm:p-9 text-[#ece0d8] space-y-4">
          <h2 className="ravel-h text-2xl sm:text-3xl text-white">Transparencia y contacto.</h2>
          <p className="text-sm leading-relaxed text-[#cbbab0]">
            Este portal se financia de forma transparente mediante enlaces de Amazon Afiliados y publicidad de Google AdSense, sin aceptar pagos por manipular posiciones en rankings. Para correcciones técnicas o sugerencias, escribe a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-white underline decoration-[#c8101a]">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/carlos-eden-lingan-borja/" className="rounded-full bg-[#c8101a] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#a90c15]">
              Conocer al propietario
            </Link>
            <Link href="/calculadora/" className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/10">
              Ir a la Calculadora
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
