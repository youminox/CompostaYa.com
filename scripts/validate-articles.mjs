#!/usr/bin/env node
/**
 * Validates all written JSON articles in src/content/articles/*.json against SEO & word-count rules
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PUBLIC_DIR = path.join(ROOT, "public");

const BANNED_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "ya seas un experto o un principiante",
  "en conclusión",
  "es crucial destacar que",
];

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

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planMap = new Map(plan.map((p) => [p.slug, p]));
const errors = [];

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

let txCount = 0;
let infoCount = 0;
let minTxWords = Infinity;
let minInfoWords = Infinity;

for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const planItem = planMap.get(art.slug);
  if (!planItem) {
    errors.push(`Article not in seo-plan.json: ${art.slug}`);
    continue;
  }

  const wc = countWords(art);
  if (art.type === "transactional") {
    txCount++;
    if (wc < minTxWords) minTxWords = wc;
    if (wc < 1100) errors.push(`Transactional too short (${wc} < 1100): ${art.slug}`);
  } else {
    infoCount++;
    if (wc < minInfoWords) minInfoWords = wc;
    if (wc < 850) errors.push(`Informational too short (${wc} < 850): ${art.slug}`);
    if (art.image || art.requiresImage) errors.push(`Informational has image: ${art.slug}`);
  }

  if (!art.products || art.products.length < 1) {
    errors.push(`Missing Amazon product card: ${art.slug}`);
  }
  if (!art.faqs || art.faqs.length < 3) {
    errors.push(`Fewer than 3 FAQs: ${art.slug}`);
  }
  if (!art.directAnswer || art.directAnswer.length < 60) {
    errors.push(`Weak/missing directAnswer: ${art.slug}`);
  }

  if (planItem.requiresImage) {
    if (!art.image) errors.push(`Missing image field on requiresImage item: ${art.slug}`);
    else {
      const abs = path.join(PUBLIC_DIR, art.image.replace(/^\/+/, ""));
      if (!fs.existsSync(abs)) errors.push(`Missing WebP file on disk: ${art.image}`);
      else if (fs.statSync(abs).size >= 100 * 1024) errors.push(`WebP >= 100 KB: ${art.image}`);
    }
  } else if (art.image) {
    errors.push(`Unexpected image on non-requiresImage item: ${art.slug}`);
  }

  for (const rel of art.relatedSlugs || []) {
    const target = planMap.get(rel);
    if (!target) errors.push(`Broken relatedSlug ${rel} in ${art.slug}`);
    else if (target.releaseAt > art.releaseAt) {
      errors.push(`Future vault relatedSlug in ${art.slug}: ${rel} (${target.releaseAt} > ${art.releaseAt})`);
    }
  }

  const fullText = JSON.stringify(art).toLowerCase();
  for (const cliche of BANNED_CLICHES) {
    if (fullText.includes(cliche)) {
      errors.push(`Banned AI cliche "${cliche}" found in ${art.slug}`);
    }
  }
}

console.log(`=== ARTICLE VALIDATION (${files.length} checked) ===`);
console.log(`Tx: ${txCount} (min words: ${txCount ? minTxWords : 0}) | Info: ${infoCount} (min words: ${infoCount ? minInfoWords : 0})`);
if (errors.length > 0) {
  console.error(`\nVALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 50)) console.error("  -", e);
  process.exit(1);
}
console.log("ALL ARTICLES PASSED VALIDATION (0 errors).");
