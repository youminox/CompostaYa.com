# CompostaYa.com — Plataforma Especializada en Compostaje Doméstico, Lombricultura y Abonos Naturales

Sitio web SEO en español especializado en compostaje doméstico, reciclaje de residuos orgánicos, lombricultura (*Eisenia fetida*), método Bokashi, fertilizantes naturales y comparativas técnicas de equipos reales en Amazon España y USA/Latinoamérica.

## Arquitectura y Características Clave
- **Framework:** Next.js 16 (App Router, `trailingSlash: true`) + React 19 + TypeScript + Tailwind CSS v4 + Vercel ISR (`revalidate = 86400`, capa estricta `server-only`).
- **Home Estilo Ravel Scroll Film Adaptado al Compostaje:** escenario fijado `700svh` a 60fps con curva monótona de Hermite, riel lateral con esfera orgánica rodante, 5 bloques tipográficos deslizantes (`Todo empieza con una cáscara`, `Verde.`, `Marrón.`, `Espera.`, `Un ciclo.`), hilo continuo SVG que se dibuja al hacer scroll y **Calculadora Interactiva de Tamaño de Compostadora y Balance C:N**.
- **Catálogo Editorial Anti-Canibalización:** **300 artículos únicos** (`150 transaccionales` en 5 subtipos: `10 top-ranking`, `70 single-product`, `34 product-type`, `18 brand`, `18 vs-comparison` + `150 informativos` guiados por Google Trends en 8 silos temáticos).
- **Imágenes WebP:** exactamente **20 fotografías realistas `< 100 KB`** (`840×560`) generadas con `gpt-image-2.5-flare` (`quality: "low"`, `output_format: "webp"`), asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial.
- **Bóveda ISR (`revalidate = 86400`, $0 USD):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberados automáticamente a razón de **2 artículos/día durante 120 días** (`20%` mensual) en orden Round-Robin entre clusters.
- **Monetización & Cumplimiento:** Amazon Afiliados geolocalizado España (`charlielingan-21`, `amazon.es`) y USA/Latam (`charlielingan-20`, `amazon.com`) con `rel="nofollow sponsored"`, Google AdSense Auto Ads (`ca-pub-1070738569472471`) y `public/ads.txt`, Chat IA `compostaya-chat` (`gpt-4o-mini`) integrado en `charlielingan.com/admin`.

## Scripts Útiles
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización de los 300 ítems de `data/seo-plan.json`.
- `node scripts/manage_vault.mjs status` — Estado de la bóveda ISR y calendario de goteo por mes.
- `node scripts/rebuild-article-index.mjs` — Regenera el índice ligero `data/article-index.json`.
- `node scripts/validate-articles.mjs` — Valida extensión de palabras, estructura SEO, enlaces y cero clichés de IA.
- `node scripts/audit-site.mjs` — Auditoría integral de producción (300 artículos, 20 WebP `< 100 KB`, AdSense, Amazon, propietario y cero fugas al bundle cliente).

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru — `info@charlielingan.com`).
