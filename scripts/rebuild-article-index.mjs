#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json (DTOs only) from src/content/articles/*.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

function countWords(article) {
  const parts = [];
  if (article.title) parts.push(article.title);
  if (article.directAnswer) parts.push(article.directAnswer);
  if (article.comparisonTable) {
    if (article.comparisonTable.caption) parts.push(article.comparisonTable.caption);
    for (const r of article.comparisonTable.rows || []) parts.push(r.join(" "));
  }
  for (const p of article.products || []) {
    parts.push(p.name, p.bestFor, p.analysis, ...(p.keySpecs || []), ...(p.pros || []), ...(p.cons || []));
  }
  for (const s of article.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      for (const r of s.table.rows || []) parts.push(r.join(" "));
    }
  }
  if (article.buyersGuide) {
    parts.push(article.buyersGuide.heading, ...(article.buyersGuide.paragraphs || []));
  }
  for (const f of article.faqs || []) {
    parts.push(f.question, f.answer);
  }
  return parts
    .filter(Boolean)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function hasValidWebp(imgPath) {
  if (!imgPath) return false;
  const abs = path.join(PUBLIC_DIR, imgPath.replace(/^\/+/, ""));
  if (!fs.existsSync(abs)) return false;
  const sz = fs.statSync(abs).size;
  return sz > 0 && sz < MAX_IMAGE_BYTES;
}

fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });
if (!fs.existsSync(ARTICLES_DIR)) {
  fs.writeFileSync(INDEX_PATH, "[]\n", "utf8");
  console.log("No articles directory yet. Wrote empty index.");
  process.exit(0);
}

const files = fs
  .readdirSync(ARTICLES_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort();

const index = [];
for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const wc = countWords(art);
  const validImg = art.type === "transactional" && art.requiresImage && hasValidWebp(art.image) ? art.image : null;
  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.type === "transactional" ? art.transactionalSubtype || "top-ranking" : null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: wc,
    requiresImage: Boolean(validImg),
    image: validImg,
    imageWidth: validImg ? art.imageWidth || 840 : null,
    imageHeight: validImg ? art.imageHeight || 560 : null,
    imageAlt: validImg ? art.imageAlt || art.title : null,
    readTime: `${Math.max(4, Math.ceil(wc / 210))} min de lectura`,
    seoStatus: art.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

index.sort((a, b) => {
  if (a.seoStatus !== b.seoStatus) return a.seoStatus === "indexed" ? -1 : 1;
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  return a.releaseAt.localeCompare(b.releaseAt) || a.slug.localeCompare(b.slug);
});

fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
