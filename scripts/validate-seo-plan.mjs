#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization & Vault Calendar Audit for data/seo-plan.json (CompostaYa.com)
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);
const VALID_CLUSTERS = new Set([
  "compostadoras-electricas",
  "compostadores-giratorios",
  "compostadores-jardin",
  "vermicompostadoras-lombrices",
  "bokashi-cubos-cocina",
  "biotrituradoras-trituradoras",
  "termometros-medidores-compost",
  "accesorios-aceleradores-compost",
]);

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
const imgs = plan.filter((p) => p.requiresImage);
const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");

if (plan.length !== 300) errors.push(`Expected 300 total items, found ${plan.length}`);
if (tx.length !== 150) errors.push(`Expected 150 transactional, found ${tx.length}`);
if (info.length !== 150) errors.push(`Expected 150 informational, found ${info.length}`);
if (imgs.length !== 20) errors.push(`Expected exactly 20 requiresImage:true, found ${imgs.length}`);
if (indexed.length !== 60) errors.push(`Expected 60 Day-1 indexed (20%), found ${indexed.length}`);
if (vault.length !== 240) errors.push(`Expected 240 vault (80%), found ${vault.length}`);

const subtypeCounts = {};
for (const item of tx) {
  subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
}
const expectedSubtypes = {
  "top-ranking": 10,
  "single-product": 70,
  "product-type": 34,
  brand: 18,
  "vs-comparison": 18,
};
for (const [k, v] of Object.entries(expectedSubtypes)) {
  if ((subtypeCounts[k] || 0) !== v) {
    errors.push(`Subtype ${k}: expected ${v}, found ${subtypeCounts[k] || 0}`);
  }
}

const slugs = new Set();
const pks = new Set();
const titles = new Set();
const metas = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const day1ByCluster = new Map();
const vaultPerDay = new Map();

for (const item of plan) {
  if (!VALID_CLUSTERS.has(item.cluster)) errors.push(`Invalid cluster ${item.cluster} on ${item.slug}`);
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const pk = item.primaryKeyword.toLowerCase().trim();
  if (pks.has(pk)) errors.push(`Duplicate primaryKeyword: ${pk}`);
  pks.add(pk);

  const t = item.title.toLowerCase().trim();
  if (titles.has(t)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(t);

  const m = item.metaDescription.toLowerCase().trim();
  if (metas.has(m)) errors.push(`Duplicate metaDescription on ${item.slug}`);
  metas.add(m);

  if (/202[4-9]|2030/.test(item.slug)) errors.push(`Slug contains year: ${item.slug}`);
  if (/[^a-z0-9-]/.test(item.slug)) errors.push(`Slug has invalid chars: ${item.slug}`);

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 2) {
      errors.push(`Missing amazonBrandsModels on ${item.slug}`);
    }
    if (item.minWords < 1100) errors.push(`Transactional minWords < 1100 on ${item.slug}`);
  } else {
    if (item.transactionalSubtype !== null) errors.push(`Informational has subtype: ${item.slug}`);
    if (item.requiresImage) errors.push(`Informational MUST NOT require image: ${item.slug}`);
    if (item.minWords < 850) errors.push(`Informational minWords < 850 on ${item.slug}`);
  }

  if (item.requiresImage) {
    if (item.seoStatus !== "indexed") errors.push(`requiresImage item not Day-1 indexed: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`requiresImage missing uniqueVisualBrief: ${item.slug}`);
  }

  if (item.seoStatus === "indexed") {
    day1ByCluster.set(item.cluster, (day1ByCluster.get(item.cluster) || 0) + 1);
  } else {
    vaultPerDay.set(item.releaseAt, (vaultPerDay.get(item.releaseAt) || 0) + 1);
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`Invalid relatedClusterSlug ${rel} on ${item.slug}`);
    } else if (target.releaseAt > item.releaseAt) {
      errors.push(`Future vault link forbidden: ${item.slug} (${item.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

for (const c of VALID_CLUSTERS) {
  const n = day1ByCluster.get(c) || 0;
  if (n < 3) errors.push(`Cluster ${c} has only ${n} Day-1 indexed articles (min 3 required)`);
}

for (const [day, count] of vaultPerDay.entries()) {
  if (count > 2) errors.push(`Vault spike on ${day}: ${count} articles (expected <= 2/day)`);
}

console.log("=== SEO PLAN AUDIT (CompostaYa.com) ===");
console.log(`Total: ${plan.length} | Tx: ${tx.length} | Info: ${info.length} | Images: ${imgs.length}`);
console.log(`Day-1 Indexed: ${indexed.length} | Vault: ${vault.length} across ${vaultPerDay.size} days`);
console.log("Subtypes:", JSON.stringify(subtypeCounts));
console.log("Day-1 by cluster:", JSON.stringify(Object.fromEntries(day1ByCluster)));

if (errors.length > 0) {
  console.error(`\nAUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
