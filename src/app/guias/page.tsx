import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Guías de Compostaje, Lombricultura y Rankings en Amazon — ${SITE_DOMAIN}`,
  description:
    "Todas nuestras comparativas técnicas de compostadoras eléctricas, giratorias, de jardín, Bokashi, vermicompostadoras, biotrituradoras y guías paso a paso.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex();

  return (
    <ClusterHubView
      title="Guías y comparativas."
      description="Biblioteca completa en español de compostaje doméstico, reciclaje de residuos orgánicos, lombricultura, método Bokashi y comparativas de equipos reales en Amazon España y USA/Latinoamérica."
      badge="Archivo Editorial Activo · CompostaYa.com"
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
