import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelCompostScrollFilm from "@/components/home/RavelCompostScrollFilm";
import RavelThreadShowcase from "@/components/home/RavelThreadShowcase";
import CompostCalculator from "@/components/CompostCalculator";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Calculadora de Compostadora, Guías y Comparativas en Amazon`,
  description:
    "Calcula los litros exactos de compostadora que necesitas según tu hogar, residuos orgánicos y espacio. Guías de compostaje doméstico, lombricultura, Bokashi y rankings reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Compostaje Doméstico, Calculadora y Comparativas`,
    description:
      "Calculadora interactiva de tamaño de compostadora y balance Carbono:Nitrógeno, además de análisis reales de Lomi, Reencle, Skaza Bokashi, Urbalive, Graf Thermo-King, FCMP y Bosch AXT.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuántos litros de compostadora necesito según el número de personas en casa?",
    a: "Como referencia práctica para compostaje exterior tradicional, calcula entre 80 y 100 litros por persona si solo compostas restos de cocina, o entre 120 y 150 litros por persona si añades césped y podas. En pisos sin jardín, bastan 3 a 5 litros por ciclo en compostadoras eléctricas, 2 cubos Bokashi de 10–16 L o una vermicompostadora modular de 40–60 L.",
  },
  {
    q: "¿Se puede compostar en un piso o apartamento sin generar malos olores ni moscas?",
    a: "Sí. Los tres sistemas más limpios para interiores son las compostadoras eléctricas con filtro de carbón activo (como Lomi, Vitamix FoodCycler o Reencle), los cubos herméticos Bokashi con salvado de microorganismos eficaces (como Skaza Organko) y las vermicompostadoras de bandejas bien equilibradas con cartón húmedo y cobertura superior.",
  },
  {
    q: "¿Cuál es la proporción ideal de materiales verdes y marrones en el compost?",
    a: "El objetivo microbiológico es una relación Carbono:Nitrógeno cercana a 25:1–30:1. En la práctica doméstica se consigue aplicando aproximadamente 2 a 3 volúmenes de material marrón seco (hojas secas, cartón sin tinta, fibra de coco o viruta fina) por cada 1 volumen de restos verdes húmedos de cocina.",
  },
  {
    q: "¿Cuándo conviene comprar una biotrituradora de ramas para hacer compost?",
    a: "Si tienes jardín con setos, árboles frutales o podas estacionales, una biotrituradora eléctrica de rodillo o turbina (como Bosch AXT 25 TC o Makita UD2500) reduce el volumen de ramas hasta 10:1 y te suministra gratis el mejor material marrón estructurante para airear la pila y acelerar la descomposición.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.alias,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel Pinned Full-Screen Scroll Film Adapted 100% to Home Composting */}
      <RavelCompostScrollFilm />

      {/* 2. Ravel Continuous Thread + Interactive Compost Calculator + Dual Editorial Showcase */}
      <RavelThreadShowcase>
        <CompostCalculator embedded />
      </RavelThreadShowcase>

      {/* 3. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="scroll-mt-24 border-y border-[#d6c5b8] bg-[#f5ede7] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Selección Editorial con Fotografías Reales
                </p>
                <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
                  Rankings y análisis en Amazon.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#3d332e]">
                  Comparativas técnicas y análisis en profundidad de los equipos más vendidos en Amazon España y USA/Latinoamérica: Lomi, Reencle, FCMP Outdoor, Joraform, Graf Thermo-King, Keter, Urbalive, Worm Factory 360, Skaza Bokashi, Bosch AXT y REOTEMP.
                </p>
              </div>
              <Link href="/guias/" className="more text-[#100d0c] shrink-0">
                Ver las {published.length} guías activas
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="cya-card group flex flex-col overflow-hidden rounded-3xl border border-[#d6c5b8] bg-white"
                >
                  <div className="relative overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.transactionalSubtype && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#100d0c]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#ece0d8]">
                        {SUBTYPE_LABELS[item.transactionalSubtype]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-base font-black leading-snug tracking-tight text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4f433c] line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#ece0d8] pt-2.5 text-[11px] font-bold text-[#100d0c]">
                      <span className="font-mono text-[#6a5b52]">{item.readTime}</span>
                      <span className="text-[#c8101a]">Analizar →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3b. Live Commercial Amazon Showcase connected to FEATURED_AMAZON_CATALOG */}
      <section
        id="vitrina-amazon"
        className="scroll-mt-24 border-b border-[#d6c5b8] bg-[#ece0d8] py-16 sm:py-20"
      >
        <div className="wrap">
          <AmazonLiveComparisonBlock
            products={FEATURED_AMAZON_CATALOG}
            eyebrow="Catálogo Verificado · Amazon Creators API"
            title="Compostadores y accesorios destacados en Amazon."
            subtitle="Precios oficiales actualizados en Amazon.es, disponibilidad en tiempo real y comparativa rápida entre Bokashi, vermicompostadoras, tambores giratorios, termocompostadores y biotrituradoras."
            compactHomeMode
          />
        </div>
      </section>

      {/* 4. 8 Thematic Silos Bento Grid */}
      <section id="categorias" className="scroll-mt-24 py-16 sm:py-24">
        <div className="wrap">
          <div className="reveal max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#14532d]">
              Arquitectura Temática Especializada
            </p>
            <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
              8 pilares de compostaje real.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#3d332e]">
              Explora nuestros silos especializados con comparativas de modelos reales de Amazon y guías prácticas basadas en las dudas más buscadas en España y Latinoamérica.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => {
              const count = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  className="cya-card group flex flex-col justify-between rounded-3xl border border-[#d6c5b8] bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl" aria-hidden="true">
                        {c.icon}
                      </span>
                      <span className="rounded-full bg-[#f5ede7] px-2.5 py-1 font-mono text-[10px] font-bold text-[#7a4a00]">
                        {count} activas
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                      {c.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4f433c]">{c.description}</p>
                  </div>
                  <p className="mt-4 border-t border-[#ece0d8] pt-3 font-mono text-[10px] font-bold text-[#6a5b52]">
                    {c.badge}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="border-y border-[#d6c5b8] bg-[#e0d4ce]/65 py-16 sm:py-24">
          <div className="wrap">
            <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Guías en Tendencia · Sin Relleno
                </p>
                <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
                  Aprende a compostar sin errores.
                </h2>
              </div>
              <Link href="/guias/" className="more text-[#100d0c] shrink-0">
                Explorar biblioteca completa
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="cya-card group flex flex-col justify-between rounded-3xl border border-[#d6c5b8] bg-white p-5"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#14532d]">
                      Guía Práctica · {info.readTime}
                    </span>
                    <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a] transition-colors">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4f433c] line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-block text-xs font-bold text-[#c8101a]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Home FAQs + E-E-A-T Trust Banner */}
      <section className="py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Respuestas Rápidas
            </p>
            <h2 className="ravel-h text-3xl sm:text-5xl text-[#100d0c]">
              Dudas frecuentes antes de empezar.
            </h2>
            <div className="mt-6 space-y-3">
              {HOME_FAQS.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group rounded-2xl border border-[#d6c5b8] bg-white p-5"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-extrabold text-[#100d0c] list-none">
                    <span>{faq.q}</span>
                    <span className="text-xl font-black text-[#c8101a] group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#352d29]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[2rem] bg-[#100d0c] p-7 sm:p-9 text-[#ece0d8] space-y-5">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Metodología Independiente
              </p>
              <h2 className="ravel-h text-3xl text-white">
                Cómo evaluamos cada compostadora.
              </h2>
              <p className="text-sm leading-relaxed text-[#d6c5b8]">
                En <strong>{SITE_DOMAIN}</strong> contrastamos fichas técnicas reales de fabricantes, materiales reciclados con protección UV, costes de recambio de filtros de carbón activo o salvado Bokashi y facilidad de cosecha de humus antes de recomendar cualquier modelo en Amazon España o USA/Latinoamérica.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full bg-[#c8101a] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                >
                  Conoce nuestra metodología
                </Link>
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
                >
                  Propietario y contacto
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
