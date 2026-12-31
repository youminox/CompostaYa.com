import type { ArticleProduct } from "@/lib/types";

export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonLinkTarget {
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
}

export interface FeaturedAmazonProduct extends ArticleProduct {
  id: string;
  cluster: string;
  guideSlug: string;
  keywords: string[];
}

export const FEATURED_AMAZON_CATALOG: FeaturedAmazonProduct[] = [
  {
    id: "skaza-bokashi-organko-2",
    name: "Skaza Bokashi Organko 2 (9,6 L)",
    badge: "Top Pisos sin Olores",
    bestFor: "Pisos y cocinas urbanas que quieren fermentar todo tipo de restos sin electricidad",
    capacity: "9,6 L (disponible en pack doble)",
    method: "Fermentación anaeróbica Bokashi + salvado EM",
    cycleTime: "14 días de fermentado",
    priceRange: "€€ / $$",
    keySpecs: [
      "Cierre hermético anti-olores",
      "Grifo inferior para biofertilizante líquido",
      "Premio Red Dot Design en plástico reciclado",
    ],
    pros: [
      "Admite restos cocinados, lácteos y cítricos",
      "Cero consumo eléctrico y tamaño compacto de encimera",
    ],
    cons: [
      "Requiere salvado Bokashi con microorganismos",
      "El fermentado final se entierra o mezcla con tierra",
    ],
    analysis:
      "Referencia europea en compostaje doméstico de cocina sin electricidad: compacto, hermético y perfecto para empezar en pisos pequeños.",
    queryES: "Skaza Bokashi Organko 2 cubo compostaje",
    queryUS: "Skaza Bokashi Organko 2 kitchen composter",
    cluster: "bokashi-cubos-cocina",
    guideSlug: "/skaza-bokashi-organko-2-opiniones/",
    keywords: ["bokashi", "skaza", "organko", "piso", "cocina", "hermetico", "cubo"],
  },
  {
    id: "plastia-urbalive-worm-farm",
    name: "Plastia Urbalive Worm Farm",
    badge: "Mejor Vermicompostadora",
    bestFor: "Balcones, galerías e interiores que buscan humus de lombriz roja californiana",
    capacity: "43 L expandible por bandejas",
    method: "Vermicompostaje con Eisenia fetida",
    cycleTime: "8 a 12 semanas",
    priceRange: "€€€ / $$$",
    keySpecs: [
      "Patas de madera y cierre hermético",
      "Grifo integrado para té de humus líquido",
      "Bandejas apilables modulares sin olores",
    ],
    pros: [
      "Diseño moderno apto para interior y balcón",
      "Produce el abono orgánico más rico para macetas",
    ],
    cons: [
      "No admite restos cocinados ni exceso de cítricos",
      "Las lombrices se compran por separado",
    ],
    analysis:
      "La vermicompostadora urbana mejor diseñada para pisos y balcones: limpia, silenciosa y muy fácil de cosechar.",
    queryES: "Plastia Urbalive vermicompostador",
    queryUS: "Urbalive Worm Farm vermicomposter",
    cluster: "vermicompostadoras-lombrices",
    guideSlug: "/plastia-urbalive-vermicompostador-analisis/",
    keywords: ["vermicompostador", "vermicompostadora", "urbalive", "plastia", "lombrices", "humus", "balcon"],
  },
  {
    id: "graf-garantia-thermo-king-400",
    name: "Graf Garantia Thermo-King 400L / 600L",
    badge: "Líder Jardín Térmico",
    bestFor: "Jardines familiares que quieren compost caliente todo el año sobre tierra",
    capacity: "400 L / 600 L / 900 L",
    method: "Termocompostador aislado Thermolen",
    cycleTime: "8 a 14 semanas",
    priceRange: "€€ / $$",
    keySpecs: [
      "Paredes aislantes Thermolen con protección UV",
      "Tapa abatible con regulación verano/invierno",
      "Doble trampilla inferior de extracción rápida",
    ],
    pros: [
      "Mantiene temperatura termófila incluso en invierno",
      "Montaje Easy-Lock sin herramientas en minutos",
    ],
    cons: [
      "Requiere suelo de tierra o rejilla anti-roedores",
      "Conviene usar aireador sacacorchos en pilas altas",
    ],
    analysis:
      "El termocompostador alemán de referencia para jardines medianos y grandes: aísla el calor microbiológico y resiste décadas a la intemperie.",
    queryES: "Graf Garantia Thermo-King 400L compostador",
    queryUS: "Graf Thermo King 400L garden composter",
    cluster: "compostadores-jardin",
    guideSlug: "/graf-garantia-thermo-king-compostador-termico/",
    keywords: ["graf", "garantia", "thermo-king", "jardin", "termocompostador", "400l", "600l", "exterior"],
  },
  {
    id: "fcmp-outdoor-im4000",
    name: "FCMP Outdoor IM4000 Doble Cámara",
    badge: "Mejor Tambor Giratorio",
    bestFor: "Patios pavimentados y terrazas donde necesitas voltear sin pala ni roedores",
    capacity: "140 L (37 galones)",
    method: "Compostador giratorio de doble cámara",
    cycleTime: "4 a 8 semanas",
    priceRange: "€€ / $$",
    keySpecs: [
      "Dos cámaras independientes para flujo continuo",
      "Estructura elevada de acero galvanizado",
      "Aletas internas aireadoras y puertas correderas",
    ],
    pros: [
      "Se voltea en 10 segundos sin esfuerzo lumbar",
      "Mantiene el compost aislado del suelo y plagas",
    ],
    cons: [
      "Requiere montaje inicial con tornillería",
      "En climas muy fríos tarda más que un modelo aislado",
    ],
    analysis:
      "El tambor giratorio más vendido por su doble cámara real: llenas un lado mientras el otro madura sin mezclar restos frescos.",
    queryES: "FCMP Outdoor IM4000 compostador giratorio",
    queryUS: "FCMP Outdoor IM4000 tumbling composter",
    cluster: "compostadores-giratorios",
    guideSlug: "/fcmp-outdoor-im4000-compostador-giratorio/",
    keywords: ["fcmp", "im4000", "giratorio", "tambor", "rotativo", "patio", "doble camara"],
  },
  {
    id: "keter-mega-composter-650",
    name: "Keter Mega Composter 650L",
    badge: "Gran Capacidad Precio",
    bestFor: "Parcelas y huertos con mucho césped, hojas secas y restos de poda",
    capacity: "650 litros",
    method: "Compostador exterior modular de resina UV",
    cycleTime: "10 a 16 semanas",
    priceRange: "€€ / $$",
    keySpecs: [
      "650 L reales de capacidad familiar",
      "Resina reciclada resistente a lluvia y sol",
      "Trampillas inferiores amplias para pala",
    ],
    pros: [
      "Excelente relación litros por euro",
      "Ventilación perimetral en todas las caras",
    ],
    cons: [
      "Pared menos aislante que el polipropileno espumado",
      "Necesita base nivelada para abrir bien las puertas",
    ],
    analysis:
      "La opción con mejor precio por litro para hogares con jardín amplio que acumulan restos vegetales cada semana.",
    queryES: "Keter Mega Composter 650L compostador",
    queryUS: "Keter Mega Composter 650L",
    cluster: "compostadores-jardin",
    guideSlug: "/keter-mega-composter-650l-analisis/",
    keywords: ["keter", "650l", "grande", "jardin", "huerto", "barato", "parcela"],
  },
  {
    id: "oxo-good-grips-cubo-encimera",
    name: "OXO Good Grips Easy-Clean (6,6 L)",
    badge: "Cubo Cocina Nº1",
    bestFor: "Acumular peladuras diarias en la encimera sin olores ni goteos",
    capacity: "6,6 L (y versión 2,8 L)",
    method: "Cubo auxiliar hermético sin filtro costoso",
    cycleTime: "Uso diario en cocina",
    priceRange: "€ / $",
    keySpecs: [
      "Tapa abatible que se mantiene abierta",
      "Interior liso anti-manchas sin recovecos",
      "Asa abatible para vaciar cómodo en el compostador",
    ],
    pros: [
      "No necesita comprar filtros de carbón de repuesto",
      "Se limpia en segundos bajo el grifo o lavavajillas",
    ],
    cons: [
      "Es un cubo de acopio, no composta por sí solo",
      "Conviene vaciarlo cada 2–3 días en verano",
    ],
    analysis:
      "El accesorio más práctico para hacer el compostaje diario cómodo: tapa sellada, cero filtros consumibles y vaciado limpio.",
    queryES: "OXO Good Grips cubo compost cocina",
    queryUS: "OXO Good Grips Easy-Clean Compost Bin",
    cluster: "bokashi-cubos-cocina",
    guideSlug: "/mejores-cubos-compost-encimera-filtro-carbon/",
    keywords: ["oxo", "cubo", "encimera", "cocina", "restos", "organico", "piso"],
  },
  {
    id: "bosch-axt-25-tc",
    name: "Bosch AXT 25 TC Biotrituradora",
    badge: "Mejor Biotrituradora",
    bestFor: "Triturar ramas de hasta 45 mm y fabricar material marrón estructurante gratis",
    capacity: "2.500 W · Ramas hasta 45 mm",
    method: "Sistema Turbine-Cut silencioso autoalimentado",
    cycleTime: "230 kg/h de poda",
    priceRange: "€€€ / $$$",
    keySpecs: [
      "Turbina silenciosa con caja colectora de 53 L",
      "Tritura madera dura y restos verdes sin atascos",
      "Tolva desmontable para guardar en menos espacio",
    ],
    pros: [
      "Reduce el volumen de poda hasta 10:1",
      "Acelera drásticamente el compostaje de jardín",
    ],
    cons: [
      "Inversión pensada para jardines con poda regular",
      "Peso elevado (30,5 kg), aunque lleva ruedas",
    ],
    analysis:
      "La biotrituradora de turbina más equilibrada para transformar ramas y setos en el estructurante perfecto de tu pila.",
    queryES: "Bosch AXT 25 TC biotrituradora",
    queryUS: "Bosch AXT 25 TC garden shredder",
    cluster: "biotrituradoras-trituradoras",
    guideSlug: "/bosch-axt-25-tc-biotrituradora-turbina/",
    keywords: ["bosch", "axt", "biotrituradora", "trituradora", "ramas", "poda", "hojas"],
  },
  {
    id: "reotemp-termometro-compost",
    name: "Termómetro de Compost Vástago Largo",
    badge: "Control Termófilo",
    bestFor: "Comprobar si tu pila alcanza 55–65 °C y saber exactamente cuándo voltear",
    capacity: "Vástago acero inoxidable 50 cm",
    method: "Medición analógica por zonas de actividad",
    cycleTime: "Lectura en 30 segundos",
    priceRange: "€ / $",
    keySpecs: [
      "Acero inoxidable hermético antiempañamiento",
      "Esfera con zonas Steady / Active / Hot",
      "Sin pilas ni calibración compleja",
    ],
    pros: [
      "Detecta al instante falta de nitrógeno o agua",
      "Indispensable para higienizar semillas de malas hierbas",
    ],
    cons: [
      "Pensado para pilas y compostadores > 200 L",
      "No doblar el vástago al clavar en pilas compactas",
    ],
    analysis:
      "La herramienta más rentable para dominar el compostaje caliente y saber con precisión científica qué ocurre en el núcleo de tu pila.",
    queryES: "termometro compost acero inoxidable vastago largo",
    queryUS: "REOTEMP Backyard Compost Thermometer 20 inch",
    cluster: "termometros-medidores-compost",
    guideSlug: "/termometros-compost-vastago-largo-acero-inoxidable/",
    keywords: ["termometro", "temperatura", "reotemp", "termofila", "medidor", "sonda"],
  },
];

const REGION_STORAGE_KEY = "compostaya_amazon_region";

export function buildAmazonUrl(target: AmazonLinkTarget, region: AmazonStoreRegion): string {
  if (region === "ES") {
    if (target.asinES) {
      return `https://www.amazon.es/dp/${target.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(target.queryES)}&tag=${AMAZON_TAG_ES}`;
  }

  if (target.asinUS) {
    return `https://www.amazon.com/dp/${target.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(target.queryUS)}&tag=${AMAZON_TAG_US}`;
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === "ES" || saved === "US") return saved;
  } catch {
    // ignore storage errors
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function setUserAmazonRegion(region: AmazonStoreRegion): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REGION_STORAGE_KEY, region);
    window.dispatchEvent(new CustomEvent("cya:region-change", { detail: region }));
  } catch {
    // ignore storage errors
  }
}
