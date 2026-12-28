import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView, { PAGE_SIZE } from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  const p = Number(page) || 1;
  if (!cluster) return { title: "Categoría no encontrada" };

  return {
    title: `${cluster.name} — Página ${p}`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/pagina/${p}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  const p = Number(page);
  if (!cluster || !Number.isInteger(p) || p < 2) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  if (p > totalPages) notFound();

  return (
    <ClusterHubView
      title={`${cluster.name}.`}
      description={cluster.description}
      badge={`${cluster.badge} · Página ${p}`}
      articles={articles}
      currentPage={p}
      basePath={`/categoria/${cluster.id}`}
      cluster={cluster}
    />
  );
}
