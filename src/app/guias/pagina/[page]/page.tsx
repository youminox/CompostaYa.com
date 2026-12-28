import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView, { PAGE_SIZE } from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const p = Number(page) || 2;
  return {
    title: `Guías y Comparativas de Compostaje — Página ${p} | ${SITE_DOMAIN}`,
    description:
      "Índice paginado de artículos activos sobre compostaje doméstico, humus de lombriz, Bokashi y equipamiento en Amazon.",
    alternates: { canonical: `${SITE_URL}/guias/pagina/${p}/` },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const p = Number(page);
  if (!Number.isInteger(p) || p < 2) notFound();

  const articles = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  if (p > totalPages) notFound();

  return (
    <ClusterHubView
      title="Guías y comparativas."
      description="Archivo editorial paginado con las publicaciones activas sobre compostaje doméstico y equipos reales en Amazon."
      badge={`Archivo Editorial · Página ${p}`}
      articles={articles}
      currentPage={p}
      basePath="/guias"
    />
  );
}
