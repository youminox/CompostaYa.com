#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for CompostaYa.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 3. Calls Supabase Edge Function `compostaya-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/compostaya-images";
const TOKEN = process.env.CYA_IMG_TOKEN || "cya-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level sunlit organic kitchen and garden editorial framing",
  "50mm shallow depth-of-field close-up highlighting dark fertile humus and stainless hardware",
  "three-quarter elevated patio perspective over warm terracotta pavers and herbs",
  "45-degree diagonal backyard workbench framing with pruned branches and cedar raised beds",
  "85mm tight macro detail highlighting clean brushed steel probes and loamy compost texture",
  "low-angle morning urban balcony framing with potted tomato plants and soft foliage bokeh",
  "horizontal editorial lifestyle view inside a bright contemporary kitchen counter",
  "clean side-profile outdoor garden corner capturing durable recycled resin composter structure",
  "overhead tidy potting bench perspective with crisp natural daylight shadows",
  "wide golden-hour kitchen garden photograph with rich organic depth",
];

const LIGHTINGS = [
  "crisp diffused morning kitchen window daylight with natural reflections",
  "warm late-afternoon golden-hour sunlight grazing garden foliage and rich dark soil",
  "soft overcast north-facing backyard daylight revealing authentic matte textures",
  "directional side-lighting emphasizing granular finished compost and wood shavings",
  "bright Scandinavian apartment natural daylight with gentle soft shadows",
  "balanced midday shaded patio light without harsh specular blowout",
  "warm spring morning sun filtering through fruit tree leaves onto timber garden beds",
];

const SETTINGS = [
  "modern Mediterranean apartment kitchen with honed stone countertop and potted basil",
  "sunlit urban balcony terrace lined with terracotta pots and wooden decking",
  "lush residential backyard vegetable garden beside cedar raised beds and stone path",
  "tidy sheltered garden potting corner with dry autumn leaves and wooden shelving",
  "bright Scandinavian-style laundry terrace with ceramic tile floor and indoor herbs",
  "rural patio with gravel path, pruned fruit tree twigs, and galvanized garden buckets",
  "contemporary sunlit kitchen island with linen towel, fresh citrus peels, and ceramic bowl",
  "verdant backyard lawn edge near wooden fence and thriving tomato vines",
];

const PALETTES = [
  "deep forest green, warm terracotta clay, rich dark espresso humus, matte charcoal",
  "warm ochre straw, cream ceramic, brushed stainless steel, natural cedar wood",
  "olive foliage green, sunlit travertine cream, matte black resin, walnut brown",
  "fresh sage green, warm linen beige, copper accents, dark loamy earth",
  "slate gray, vibrant herb green, chestnut bark brown, crisp porcelain white",
  "moss green, golden dry leaf amber, weathered teak, muted terracotta",
];

function loadUsed() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsed(entries) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(entries, null, 2) + "\n", "utf8");
}

function existingWebpCount() {
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, idx, used) {
  const usedSigs = new Set(used.map((u) => u.signature));
  let chosen = null;
  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (idx + offset) % CAMERA_ANGLES.length;
    const lIdx = (idx * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (idx * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (idx * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSigs.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }
  const subject = item.uniqueVisualBrief || item.title;
  const prompt = [
    subject,
    `Setting: ${chosen.setting}`,
    `Lighting: ${chosen.lighting}`,
    `Camera angle: ${chosen.angle}`,
    `Color palette: ${chosen.palette}`,
    "Photorealistic documentary editorial photograph. Strictly no text, no labels, no logos, no watermarks.",
  ].join(". ");
  return { ...chosen, subject, prompt };
}

async function compressUnder100KB(inputBuffer, outPath) {
  let width = 840;
  let height = 560;
  let quality = 78;

  for (let attempt = 0; attempt < 8; attempt++) {
    const buf = await sharp(inputBuffer)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 5 })
      .toBuffer();

    if (buf.length < MAX_BYTES) {
      fs.writeFileSync(outPath, buf);
      return { bytes: buf.length, width, height, quality };
    }
    quality = Math.max(42, quality - 8);
    if (attempt >= 4) {
      width = 750;
      height = 500;
    }
  }

  const fallback = await sharp(inputBuffer)
    .resize(720, 480, { fit: "cover" })
    .webp({ quality: 40, effort: 6 })
    .toBuffer();
  fs.writeFileSync(outPath, fallback);
  return { bytes: fallback.length, width: 720, height: 480, quality: 40 };
}

async function generateOne(item, idx) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return;
  }

  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`SAFETY BLOCK: ${item.slug} is not an approved requiresImage transactional item.`);
  }

  const currentTotal = existingWebpCount();
  if (currentTotal >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD LIMIT REACHED: ${currentTotal}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  const used = loadUsed();
  const spec = buildUniquePromptParts(item, idx, used);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-cya-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt: spec.prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: HTTP ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const info = await compressUnder100KB(rawBuf, outPath);
  if (info.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${info.bytes} bytes)`);
  }

  const updated = used.filter((u) => u.slug !== item.slug);
  updated.push({
    slug: item.slug,
    model: "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    subject: spec.subject,
    setting: spec.setting,
    lighting: spec.lighting,
    angle: spec.angle,
    palette: spec.palette,
    signature: spec.signature,
    bytes: info.bytes,
    width: info.width,
    height: info.height,
    createdAt: new Date().toISOString(),
  });
  saveUsed(updated);

  console.log(
    `[OK ${existingWebpCount()}/${MAX_TOTAL_IMAGES}] ${item.slug}.webp -> ${(info.bytes / 1024).toFixed(1)} KB (${info.width}x${info.height}, q=${info.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const eligible = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);

  if (eligible.length > MAX_TOTAL_IMAGES) {
    throw new Error(`SEO plan marks ${eligible.length} images, exceeding hard limit ${MAX_TOTAL_IMAGES}`);
  }

  if (args.includes("--all-required")) {
    for (let i = 0; i < eligible.length; i++) {
      await generateOne(eligible[i], i);
    }
    console.log(`Completed required image check: ${existingWebpCount()}/${MAX_TOTAL_IMAGES} WebP files ready.`);
    return;
  }

  const slugIdx = args.indexOf("--slug");
  if (slugIdx !== -1 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const idx = eligible.findIndex((p) => p.slug === slug);
    if (idx === -1) throw new Error(`Slug ${slug} is not in the 20 approved requiresImage items.`);
    await generateOne(eligible[idx], idx);
    return;
  }

  console.log("Usage:\n  node scripts/generate-image.mjs --slug <slug>\n  node scripts/generate-image.mjs --all-required");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
