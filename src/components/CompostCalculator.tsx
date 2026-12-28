"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { OPEN_CHAT_EVENT } from "@/lib/chat-constants";

type SpaceType = "encimera" | "balcon" | "patio" | "jardin";
type GardenWaste = "ninguno" | "macetas" | "jardin_medio" | "parcela_grande";
type ClimateType = "templado" | "frio" | "calido";

interface RecommendationModel {
  name: string;
  tag: string;
  capacity: string;
  reason: string;
  queryES: string;
  queryUS: string;
  guideSlug: string;
}

export default function CompostCalculator({ embedded = false }: { embedded?: boolean }) {
  const [people, setPeople] = useState<number>(3);
  const [kitchenKgWeek, setKitchenKgWeek] = useState<number>(4.5);
  const [customKg, setCustomKg] = useState<boolean>(false);
  const [includesCooked, setIncludesCooked] = useState<boolean>(false);
  const [gardenWaste, setGardenWaste] = useState<GardenWaste>("macetas");
  const [space, setSpace] = useState<SpaceType>("balcon");
  const [climate, setClimate] = useState<ClimateType>("templado");

  const handlePeopleChange = (next: number) => {
    setPeople(next);
    if (!customKg) {
      setKitchenKgWeek(Number((next * 1.5).toFixed(1)));
    }
  };

  const result = useMemo(() => {
    const gardenKgWeek =
      gardenWaste === "ninguno"
        ? 0
        : gardenWaste === "macetas"
        ? 0.8
        : gardenWaste === "jardin_medio"
        ? 6.5
        : 18;

    const totalGreenKgWeek = kitchenKgWeek + gardenKgWeek * 0.45;
    const totalBrownKgWeek = gardenKgWeek * 0.55;
    const totalOrganicKgYear = (kitchenKgWeek + gardenKgWeek) * 52;

    // Recommended brown material (dry leaves / shredded cardboard) in liters per week to keep C:N ~ 28:1
    const neededBrownLitersWeek = Math.max(
      1.5,
      Number((totalGreenKgWeek * 2.4 - totalBrownKgWeek * 1.2).toFixed(1))
    );

    // Annual finished compost yield (~32% of initial wet mass) & avoided methane CO2e (~1.1 kg CO2e per kg diverted)
    const annualCompostKg = Math.round(totalOrganicKgYear * 0.32);
    const avoidedCo2Kg = Math.round(totalOrganicKgYear * 1.05);

    // Climate maturation factor (cold climates need ~25% extra capacity because breakdown slows down)
    const climateFactor = climate === "frio" ? 1.25 : climate === "calido" ? 0.92 : 1.0;

    // Weekly liters of fresh mix (wet scraps ~1.3 L/kg + dry carbon ~2.5 L/kg, settling ~45%)
    const weeklyInputLiters = (kitchenKgWeek * 1.3 + gardenKgWeek * 1.6 + neededBrownLitersWeek * 0.45) * 0.65;

    let systemTitle = "";
    let systemSubtitle = "";
    let recommendedLiters = 0;
    let cycleWeeks = 12;
    let primaryGuideSlug = "/mejores-compostadoras-electricas-cocina/";
    let models: RecommendationModel[] = [];

    if (space === "encimera") {
      if (includesCooked) {
        systemTitle = "Compostadora Eléctrica o Sistema Bokashi Doble";
        systemSubtitle =
          "Admite restos cocinados, lácteos o pequeños restos proteicos sin olores ni insectos en cocina.";
        recommendedLiters = people <= 2 ? 10 : people <= 4 ? 16 : 19;
        cycleWeeks = 2;
        primaryGuideSlug = "/mejores-compostadoras-bokashi-cocina/";
        models = [
          {
            name: "Skaza Bokashi Organko 2 (Pack Doble)",
            tag: "Mejor sin electricidad",
            capacity: "2 × 9,6 L",
            reason: "Fermentación hermética para llenar un cubo mientras el otro madura 14 días.",
            queryES: "Skaza Bokashi Organko 2",
            queryUS: "Skaza Bokashi Organko 2",
            guideSlug: "/skaza-bokashi-organko-2-opiniones/",
          },
          {
            name: "Reencle Prime Compostador Microbiano",
            tag: "Compost vivo en 24h",
            capacity: "14 L diarios",
            reason: "Digestión microbiana real silenciosa ideal para cocinas familiares.",
            queryES: "Reencle Prime compostador electrico",
            queryUS: "Reencle Prime electric composter",
            guideSlug: "/reencle-prime-compostador-microbiano-analisis/",
          },
          {
            name: "Pela Lomi Classic / Lomi 2",
            tag: "Más rápido en encimera",
            capacity: "3 L por ciclo",
            reason: "Deshidrata y reduce volumen un 80% en 4 a 16 horas con filtro de carbón.",
            queryES: "Lomi compostador electrico cocina",
            queryUS: "Lomi smart waste kitchen composter",
            guideSlug: "/pela-lomi-compostadora-electrica-opiniones/",
          },
        ];
      } else {
        systemTitle = "Compostadora Eléctrica de Encimera o Cubo Bokashi";
        systemSubtitle =
          "Máxima higiene para pisos sin terraza: reduce residuos vegetales y evita bolsas húmedas.";
        recommendedLiters = people <= 2 ? 3 : people <= 4 ? 5 : 14;
        cycleWeeks = 1;
        primaryGuideSlug = "/mejores-compostadoras-electricas-cocina/";
        models = [
          {
            name: "Pela Lomi Classic (3L)",
            tag: "Líder encimera",
            capacity: "3 L / ciclo",
            reason: "Compacta, silenciosa y con modo Grow para enriquecer macetas.",
            queryES: "Lomi compostadora electrica",
            queryUS: "Lomi kitchen composter",
            guideSlug: "/pela-lomi-compostadora-electrica-opiniones/",
          },
          {
            name: "Vitamix FoodCycler Eco 5",
            tag: "Gran capacidad familiar",
            capacity: "5 L / ciclo",
            reason: "Cubeta cerámica lavable en lavavajillas y doble capacidad para 3–5 personas.",
            queryES: "Vitamix FoodCycler Eco 5",
            queryUS: "Vitamix FoodCycler Eco 5",
            guideSlug: "/mejores-compostadoras-electricas-cocina/",
          },
          {
            name: "Hozelock Bokashi Kitchen 16L",
            tag: "Opción económica 0 W",
            capacity: "16 L con grifo",
            reason: "Produce fertilizante líquido Bokashi sin consumo eléctrico.",
            queryES: "Hozelock Bokashi compostador 16L",
            queryUS: "Hozelock Bokashi composter",
            guideSlug: "/mejores-compostadoras-bokashi-cocina/",
          },
        ];
      }
    } else if (space === "balcon") {
      if (includesCooked) {
        systemTitle = "Doble Cubo Bokashi + Compostador Compacto de Terraza";
        systemSubtitle =
          "Pre-fermenta cocinados en Bokashi y termina el curado en sustrato o tambor pequeño.";
        recommendedLiters = Math.max(32, Math.round(weeklyInputLiters * 6 * climateFactor));
        cycleWeeks = 6;
        primaryGuideSlug = "/mejores-compostadoras-bokashi-cocina/";
        models = [
          {
            name: "Skaza Bokashi Organko 1 (Pack 2×16L)",
            tag: "Flujo continuo",
            capacity: "32 L totales",
            reason: "Acepta todo tipo de restos de cocina sin atraer moscas al balcón.",
            queryES: "Skaza Bokashi Organko 1 16L",
            queryUS: "Skaza Bokashi Organko 16L",
            guideSlug: "/mejores-compostadoras-bokashi-cocina/",
          },
          {
            name: "FCMP Outdoor IM4000 Doble Cámara",
            tag: "Si cabe 70×65 cm",
            capacity: "140 L (37 gal)",
            reason: "Elevado del suelo, limpio para balcones amplios y fácil de girar.",
            queryES: "FCMP Outdoor IM4000 compostador giratorio",
            queryUS: "FCMP Outdoor IM4000 tumbling composter",
            guideSlug: "/fcmp-outdoor-im4000-compostador-giratorio/",
          },
          {
            name: "OXO Good Grips Easy-Clean Compost Bin",
            tag: "Cubo auxiliar cocina",
            capacity: "6,6 L",
            reason: "Recoge restos diarios sin goteo antes de volcar al sistema del balcón.",
            queryES: "OXO Good Grips cubo compost cocina",
            queryUS: "OXO Good Grips compost bin",
            guideSlug: "/mejores-cubos-compost-encimera-filtro-carbon/",
          },
        ];
      } else {
        systemTitle = "Vermicompostadora de Bandejas (Lombriz Roja Californiana)";
        systemSubtitle =
          "Produce el mejor humus de lombriz del mundo en menos de 0,3 m² de terraza o galería techada.";
        recommendedLiters = people <= 2 ? 35 : people <= 4 ? 55 : 75;
        cycleWeeks = 10;
        primaryGuideSlug = "/mejores-vermicompostadoras-domesticas-lombrices/";
        models = [
          {
            name: "Plastia Urbalive Worm Farm",
            tag: "Mejor diseño urbano",
            capacity: "43 L (expandible)",
            reason: "Cierre hermético anti-mosquitas, patas elevadas y grifo de humus líquido.",
            queryES: "Plastia Urbalive vermicompostador",
            queryUS: "Urbalive Worm Farm composter",
            guideSlug: "/plastia-urbalive-vermicompostador-analisis/",
          },
          {
            name: "Worm Factory 360 (4 a 6 Bandejas)",
            tag: "Más escalable",
            capacity: "50–70 L",
            reason: "Crece con tu familia añadiendo bandejas y mantiene ventilación óptima.",
            queryES: "Worm Factory 360 vermicompostador",
            queryUS: "Worm Factory 360 worm composter",
            guideSlug: "/worm-factory-360-vermicompostadora-bandejas/",
          },
          {
            name: "Urban Worm Bag Version 2",
            tag: "Flujo continuo transpirable",
            capacity: "110 L útiles",
            reason: "Tela transpirable que evita exceso de humedad y cosecha inferior con cremallera.",
            queryES: "Urban Worm Bag V2 vermicompostador",
            queryUS: "Urban Worm Bag Version 2",
            guideSlug: "/mejores-vermicompostadoras-domesticas-lombrices/",
          },
        ];
      }
    } else if (space === "patio") {
      recommendedLiters = Math.max(
        125,
        Math.min(380, Math.round((weeklyInputLiters * 10 * climateFactor) / 10) * 10)
      );
      systemTitle = "Compostador Giratorio de Tambor (Doble Cámara)";
      systemSubtitle =
        "Ideal sobre suelo pavimentado: no mancha baldosas, bloquea roedores y acelera la maduración al voltear sin pala.";
      cycleWeeks = 8;
      primaryGuideSlug = "/mejores-compostadores-giratorios-tambor/";
      models = [
        {
          name: "FCMP Outdoor IM4000 Dual Chamber",
          tag: "Top ventas calidad-precio",
          capacity: "140 L (37 gal)",
          reason: "Doble compartimento para cargar un lado mientras el otro termina de curar.",
          queryES: "FCMP Outdoor IM4000 compostador",
          queryUS: "FCMP Outdoor IM4000 tumbling composter",
          guideSlug: "/fcmp-outdoor-im4000-compostador-giratorio/",
        },
        {
          name: "Joraform Jora JK125 Térmico",
          tag: "Mejor en climas fríos",
          capacity: "125 L aislados",
          reason: "Acero galvanizado + aislamiento térmico capaz de compostar en invierno a 60 °C.",
          queryES: "Joraform Jora JK125 compostador",
          queryUS: "Jora JK125 compost tumbler",
          guideSlug: "/joraform-jora-jk125-compostador-termico-giratorio/",
        },
        {
          name: "VIVOSUN Dual Rotating 43 Gal",
          tag: "Capacidad familiar",
          capacity: "160 L (43 gal)",
          reason: "Puertas correderas amplias, aletas aireadoras internas y estructura metálica.",
          queryES: "VIVOSUN compostador giratorio 160L",
          queryUS: "VIVOSUN dual rotating compost tumbler 43 gal",
          guideSlug: "/mejores-compostadores-giratorios-tambor/",
        },
      ];
    } else {
      recommendedLiters = Math.max(
        300,
        Math.min(1200, Math.round((weeklyInputLiters * 18 * climateFactor) / 50) * 50)
      );
      systemTitle =
        recommendedLiters >= 600
          ? "Termocompostador de Gran Volumen (600–900 L) + Biotrituradora"
          : "Termocompostador de Jardín sobre Tierra Directa (300–500 L)";
      systemSubtitle =
        "Contacto directo con lombrices y microorganismos del suelo para procesar cocina, césped y restos de poda.";
      cycleWeeks = 14;
      primaryGuideSlug = "/mejores-compostadores-jardin-exterior/";
      models = [
        {
          name: "Graf Garantia Thermo-King (400L / 600L / 900L)",
          tag: "Mejor aislamiento Thermolen",
          capacity: "400 a 900 L",
          reason: "Retiene el calor termófilo todo el año y cuenta con trampillas inferiores amplias.",
          queryES: "Graf Garantia Thermo-King compostador",
          queryUS: "Graf Thermo-King garden composter",
          guideSlug: "/graf-garantia-thermo-king-compostador-termico/",
        },
        {
          name: "Keter Mega Composter 650L",
          tag: "Relación litros/precio",
          capacity: "650 L",
          reason: "Resina reciclada con protección UV, ventilación perimetral y montaje sin herramientas.",
          queryES: "Keter Mega Composter 650L",
          queryUS: "Keter Mega Composter 650L",
          guideSlug: "/keter-mega-composter-650l-analisis/",
        },
        {
          name: "Bosch AXT 25 TC Biotrituradora",
          tag: "Acelera la poda ×4",
          capacity: "Ramas hasta 45 mm",
          reason: "Convierte podas leñosas y restos verdes en estructurante marrón para tu compost.",
          queryES: "Bosch AXT 25 TC biotrituradora",
          queryUS: "Bosch AXT 25 TC shredder",
          guideSlug: "/bosch-axt-25-tc-biotrituradora-turbina/",
        },
      ];
    }

    const recommendedGallons = Math.max(1, Math.round(recommendedLiters * 0.264172));
    const cnAdvice =
      gardenWaste === "parcela_grande"
        ? "Tu mezcla tendrá buen aporte de poda leñosa: tritura las ramas a < 3 cm y humedece como una esponja escurrida."
        : "Al predominar restos de cocina húmedos (ricos en nitrógeno), añade siempre 2 partes de material marrón seco (hojas secas, cartón sin tinta o fibra de coco) por cada 1 parte verde.";

    return {
      systemTitle,
      systemSubtitle,
      recommendedLiters,
      recommendedGallons,
      cycleWeeks,
      neededBrownLitersWeek,
      annualCompostKg,
      avoidedCo2Kg,
      cnAdvice,
      primaryGuideSlug,
      models,
    };
  }, [people, kitchenKgWeek, includesCooked, gardenWaste, space, climate]);

  const askAiAssistant = () => {
    const prompt = `Somos ${people} personas con ${kitchenKgWeek} kg/semana de restos orgánicos en espacio tipo "${space}" y clima "${climate}". La calculadora recomienda ${result.recommendedLiters} L (${result.systemTitle}). ¿Qué trucos debo aplicar el primer mes para evitar malos olores?`;
    window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
  };

  return (
    <div
      id="calculadora"
      className={`scroll-mt-24 rounded-[2.25rem] border border-[#100d0c]/15 bg-[#f5ede7] shadow-xl ${
        embedded ? "p-6 sm:p-10" : "p-6 sm:p-11"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#d6c5b8] pb-6">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Calculadora Técnica Interactiva · CompostaYa.com
          </p>
          <h2 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Calcula tu compostadora exacta.
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#3d332e]">
            Dimensiona la capacidad real en litros y galones según las personas de tu hogar, tus residuos semanales, el espacio disponible y el clima, con diagnóstico de relación Carbono:Nitrógeno (C:N).
          </p>
        </div>
        {embedded && (
          <Link
            href="/calculadora/"
            className="shrink-0 rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-xs font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
          >
            Pantalla completa →
          </Link>
        )}
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* 1. Household People */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5">
            <div className="flex items-center justify-between">
              <label htmlFor="cya-people" className="text-sm font-black text-[#100d0c]">
                1. Personas en el hogar
              </label>
              <span className="rounded-full bg-[#100d0c] px-3 py-1 font-mono text-xs font-bold text-[#ece0d8]">
                {people} {people === 1 ? "persona" : "personas"}
              </span>
            </div>
            <input
              id="cya-people"
              type="range"
              min={1}
              max={8}
              step={1}
              value={people}
              onChange={(e) => handlePeopleChange(Number(e.target.value))}
              className="mt-3 w-full accent-[#c8101a] cursor-pointer"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-[#6a5b52]">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
              <span>6</span>
              <span>7</span>
              <span>8+</span>
            </div>
          </div>

          {/* 2. Weekly Kitchen Scraps */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5">
            <div className="flex items-center justify-between">
              <label htmlFor="cya-kg" className="text-sm font-black text-[#100d0c]">
                2. Residuos orgánicos de cocina / semana
              </label>
              <span className="rounded-full bg-[#14532d]/12 px-3 py-1 font-mono text-xs font-bold text-[#14532d]">
                {kitchenKgWeek.toFixed(1)} kg/sem
              </span>
            </div>
            <input
              id="cya-kg"
              type="range"
              min={1}
              max={18}
              step={0.5}
              value={kitchenKgWeek}
              onChange={(e) => {
                setCustomKg(true);
                setKitchenKgWeek(Number(e.target.value));
              }}
              className="mt-3 w-full accent-[#14532d] cursor-pointer"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4f433c]">
              <span>¿Quieres compostar también restos cocinados, queso o carne?</span>
              <div className="inline-flex rounded-full border border-[#d6c5b8] bg-[#f5ede7] p-0.5">
                <button
                  type="button"
                  onClick={() => setIncludesCooked(false)}
                  className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                    !includesCooked ? "bg-[#100d0c] text-white" : "text-[#4f433c]"
                  }`}
                >
                  Solo vegetales
                </button>
                <button
                  type="button"
                  onClick={() => setIncludesCooked(true)}
                  className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                    includesCooked ? "bg-[#c8101a] text-white" : "text-[#4f433c]"
                  }`}
                >
                  Sí, de todo
                </button>
              </div>
            </div>
          </div>

          {/* 3. Space Available */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5">
            <p className="text-sm font-black text-[#100d0c]">3. Espacio disponible</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: "encimera", label: "Cocina / Encimera", desc: "Piso sin balcón" },
                  { id: "balcon", label: "Balcón / Terraza", desc: "0,3 a 1 m² techado" },
                  { id: "patio", label: "Patio Pavimentado", desc: "Suelo de baldosa" },
                  { id: "jardin", label: "Jardín / Huerta", desc: "Tierra directa" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSpace(opt.id)}
                  className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                    space === opt.id
                      ? "border-[#c8101a] bg-[#c8101a]/8 shadow-sm"
                      : "border-[#d6c5b8] bg-[#f5ede7]/50 hover:border-[#100d0c]/40"
                  }`}
                >
                  <p className="text-xs sm:text-sm font-extrabold text-[#100d0c]">{opt.label}</p>
                  <p className="text-[11px] text-[#5d4f47]">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Garden Waste + Climate */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5">
              <label htmlFor="cya-garden" className="block text-sm font-black text-[#100d0c]">
                4. Restos de poda y césped
              </label>
              <select
                id="cya-garden"
                value={gardenWaste}
                onChange={(e) => setGardenWaste(e.target.value as GardenWaste)}
                className="mt-2.5 w-full rounded-xl border border-[#d6c5b8] bg-[#f5ede7] px-3 py-2.5 text-xs font-bold text-[#100d0c]"
              >
                <option value="ninguno">Ninguno (solo cocina)</option>
                <option value="macetas">Macetas y plantas de balcón</option>
                <option value="jardin_medio">Jardín pequeño / medio (&lt; 250 m²)</option>
                <option value="parcela_grande">Parcela grande con árboles (&gt; 250 m²)</option>
              </select>
            </div>

            <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5">
              <label htmlFor="cya-climate" className="block text-sm font-black text-[#100d0c]">
                5. Clima predominante
              </label>
              <select
                id="cya-climate"
                value={climate}
                onChange={(e) => setClimate(e.target.value as ClimateType)}
                className="mt-2.5 w-full rounded-xl border border-[#d6c5b8] bg-[#f5ede7] px-3 py-2.5 text-xs font-bold text-[#100d0c]"
              >
                <option value="templado">Templado / Mediterráneo</option>
                <option value="frio">Frío / Invierno con heladas</option>
                <option value="calido">Cálido / Tropical o seco</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div className="rounded-3xl bg-[#100d0c] p-6 sm:p-7 text-[#ece0d8]">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
              Resultado Técnico Recomendado
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="ravel-h text-5xl sm:text-6xl text-white">
                {result.recommendedLiters} L
              </span>
              <span className="font-mono text-sm text-[#cbbab0]">
                ({result.recommendedGallons} galones aprox.)
              </span>
            </div>
            <p className="mt-3 text-lg font-black text-white">{result.systemTitle}</p>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#d6c5b8]">
              {result.systemSubtitle}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white/8 p-3">
                <p className="font-mono text-[10px] uppercase text-[#cbbab0]">Marrón / sem</p>
                <p className="mt-1 text-base font-black text-white">
                  {result.neededBrownLitersWeek} L
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-3">
                <p className="font-mono text-[10px] uppercase text-[#cbbab0]">Abono / año</p>
                <p className="mt-1 text-base font-black text-white">
                  ~{result.annualCompostKg} kg
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-3">
                <p className="font-mono text-[10px] uppercase text-[#cbbab0]">CO₂e evitado</p>
                <p className="mt-1 text-base font-black text-[#86efac]">
                  -{result.avoidedCo2Kg} kg
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-white/12 bg-white/5 p-3.5 text-xs leading-relaxed text-[#ece0d8]">
              <strong className="text-[#fde68a]">Regla C:N (28:1):</strong> {result.cnAdvice}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={result.primaryGuideSlug}
                className="rounded-full bg-[#c8101a] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
              >
                Ver ranking recomendado →
              </Link>
              <button
                type="button"
                onClick={askAiAssistant}
                className="rounded-full border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Consultar al Asesor IA
              </button>
            </div>
          </div>

          {/* 3 Real Amazon Models matched to the calculated capacity */}
          <div className="rounded-3xl border border-[#d6c5b8] bg-white p-5 space-y-3">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#14532d]">
              Modelos Reales en Amazon Ajustados a tu Cálculo
            </p>
            <div className="space-y-3">
              {result.models.map((m) => (
                <div
                  key={m.name}
                  className="flex flex-col gap-2.5 rounded-2xl border border-[#ece0d8] bg-[#f5ede7]/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-[#100d0c]">{m.name}</span>
                      <span className="rounded-full bg-[#100d0c]/8 px-2 py-0.5 font-mono text-[10px] font-bold text-[#7a4a00]">
                        {m.capacity}
                      </span>
                    </div>
                    <p className="text-xs text-[#4f433c]">{m.reason}</p>
                    <Link
                      href={m.guideSlug}
                      className="inline-block text-[11px] font-bold text-[#14532d] hover:underline"
                    >
                      Leer análisis técnico →
                    </Link>
                  </div>
                  <div className="shrink-0">
                    <AmazonButton
                      target={{ queryES: m.queryES, queryUS: m.queryUS }}
                      label="Ver precio"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-bold text-white hover:bg-[#a90c15] transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
