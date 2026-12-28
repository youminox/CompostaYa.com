#!/usr/bin/env node
/**
 * ISR Vault Manager CLI for CompostaYa.com
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const cmd = process.argv[2] || "status";

if (cmd === "status") {
  const indexed = plan.filter((p) => p.seoStatus === "indexed");
  const vault = plan.filter((p) => p.seoStatus === "vault");
  const unlocked = vault.filter((p) => p.releaseAt <= todayIso);
  const stillLocked = vault.filter((p) => p.releaseAt > todayIso);

  const byMonth = new Map();
  for (const v of vault) {
    const ym = (v.releaseAt || "").slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }

  console.log("=== COMPOSTAYA.COM ISR VAULT STATUS ===");
  console.log(`Today (America/Lima): ${todayIso}`);
  console.log(`Total plan articles:  ${plan.length}`);
  console.log(`Day-1 indexed:        ${indexed.length} (${((indexed.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`Vault total:          ${vault.length} (Unlocked today: ${unlocked.length} | Locked future: ${stillLocked.length})`);
  console.log(`Completed on disk:    ${plan.filter((p) => p.status === "completed").length}/${plan.length}`);
  console.log("\nMonthly Drip Schedule (vault items):");
  for (const [ym, count] of [...byMonth.entries()].sort()) {
    console.log(`  ${ym}: ${count} articles`);
  }
} else if (cmd === "release") {
  const countIdx = process.argv.indexOf("--count");
  const count = countIdx !== -1 ? Number(process.argv[countIdx + 1]) : 5;
  if (!Number.isInteger(count) || count <= 0) {
    console.error("Invalid --count value.");
    process.exit(1);
  }

  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of candidates) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  const compact = "[\n" + plan.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n";
  fs.writeFileSync(PLAN_PATH, compact, "utf8");
  console.log(`Released ${candidates.length} articles to indexed (${todayIso}). Run rebuild-article-index.mjs next.`);
} else {
  console.log("Usage:\n  node scripts/manage_vault.mjs status\n  node scripts/manage_vault.mjs release --count N");
}
