import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description:
    "Condiciones de uso, propiedad intelectual y limitación de responsabilidad de CompostaYa.com.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
            Condiciones de Uso
          </p>
          <h1 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Términos y Condiciones.
          </h1>
        </div>

        <div className="rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            El acceso y navegación en <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
            <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.address}, email{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            ), implica la aceptación plena de los presentes términos de uso.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">1. Naturaleza informativa de las guías y calculadora</h2>
          <p>
            Los cálculos de capacidad en litros, relación Carbono:Nitrógeno, producción anual de compost y recomendaciones de equipos tienen finalidad estrictamente orientativa y educativa. Verifica siempre las especificaciones eléctricas, dimensiones exactas y manual de seguridad del fabricante antes de instalar o utilizar cualquier equipo de compostaje o biotrituradora.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">2. Propiedad intelectual</h2>
          <p>
            Todos los textos, estructuras comparativas, tablas, diseños y código fuente de {SITE_DOMAIN} son propiedad de {LEGAL_OWNER.name}. Las marcas y nombres comerciales citados en los análisis pertenecen a sus respectivos propietarios y se mencionan con fines estrictamente informativos y comparativos.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">3. Enlaces externos y precios</h2>
          <p>
            {SITE_DOMAIN} no vende productos directamente ni procesa pagos. Las compras realizadas mediante enlaces a Amazon.es o Amazon.com se rigen exclusivamente por los términos, garantías y políticas de devolución de Amazon.
          </p>
        </div>
      </div>
    </section>
  );
}
