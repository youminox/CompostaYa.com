import type { Metadata } from "next";
import Link from "next/link";
import CompostCalculator from "@/components/CompostCalculator";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Tamaño de Compostadora y Balance C:N — ${SITE_DOMAIN}`,
  description:
    "Calcula gratis cuántos litros de compostadora necesitas según personas en casa, residuos orgánicos semanales, espacio y clima. Incluye proporción Carbono:Nitrógeno y modelos en Amazon.",
  alternates: { canonical: `${SITE_URL}/calculadora/` },
};

export default function CalculadoraPage() {
  return (
    <section className="py-10 sm:py-16">
      <div className="wrap space-y-10">
        <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-[#5d4f47]">
          <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
          <span>/</span>
          <span className="text-[#100d0c]">Calculadora de Compostadora</span>
        </nav>

        <CompostCalculator />

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
            <p className="font-mono text-xs font-bold uppercase text-[#14532d]">Fórmula Doméstica</p>
            <h2 className="mt-2 text-xl font-black text-[#100d0c]">Litros por persona</h2>
            <p className="mt-2 text-sm text-[#3d332e]">
              Un hogar promedio genera entre 1,2 y 1,8 kg de restos orgánicos por persona a la semana. En exterior conviene reservar 80–120 L por integrante para no saturar la pila antes de que madure el primer lote.
            </p>
          </div>
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
            <p className="font-mono text-xs font-bold uppercase text-[#7a4a00]">Regla Anti-Olores</p>
            <h2 className="mt-2 text-xl font-black text-[#100d0c]">Equilibrio C:N 30:1</h2>
            <p className="mt-2 text-sm text-[#3d332e]">
              Los malos olores aparecen por exceso de nitrógeno húmedo y falta de oxígeno. Añadir 2 a 3 volúmenes de material marrón seco (cartón sin tinta, hojas secas o fibra de coco) por cada volumen verde estabiliza el olor en 24 horas.
            </p>
          </div>
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-6">
            <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Impacto Ambiental</p>
            <h2 className="mt-2 text-xl font-black text-[#100d0c]">Menos metano en vertedero</h2>
            <p className="mt-2 text-sm text-[#3d332e]">
              Cada kilo de restos orgánicos compostados en casa evita emisiones de metano en rellenos sanitarios y devuelve alrededor de 300 a 350 gramos de enmienda viva rica en microbiología útil para macetas y huertos.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
