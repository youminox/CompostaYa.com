export const SITE_DOMAIN = "CompostaYa.com";
export const SITE_NAME = "CompostaYa";
export const SITE_URL = "https://compostaya.com";
export const SITE_TAGLINE =
  "Calculadora de Compostadora, Guías de Compostaje Doméstico y Comparativas en Amazon";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  alias: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  description: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "compostadoras-electricas",
    name: "Compostadoras Eléctricas de Cocina",
    shortName: "Eléctricas Cocina",
    icon: "⚡",
    badge: "Lomi · Vitamix FoodCycler · Reencle · GEME · Sage",
    description:
      "Recicladores eléctricos de encimera y compostadores microbianos con filtro de carbón activo para reducir residuos orgánicos en pisos sin malos olores.",
  },
  {
    id: "compostadores-giratorios",
    name: "Compostadores Giratorios de Tambor",
    shortName: "Giratorios Tambor",
    icon: "🔄",
    badge: "FCMP IM4000 · Joraform · VIVOSUN · Maze · Lifetime",
    description:
      "Tambores rotativos de doble cámara y compostadores térmicos elevados sobre patas para airear sin esfuerzo, acelerar el curado y bloquear roedores.",
  },
  {
    id: "compostadores-jardin",
    name: "Compostadores de Jardín y Termocompostadores",
    shortName: "Jardín y Térmicos",
    icon: "🌿",
    badge: "Graf Thermo-King · Keter · Prosperplast · AL-KO · Geobin",
    description:
      "Contenedores de gran capacidad (300 a 1.200 litros), termocompostadores aislados de pared gruesa, módulos expandibles y compostaje en exterior.",
  },
  {
    id: "vermicompostadoras-lombrices",
    name: "Vermicompostadoras y Lombricultura",
    shortName: "Lombricultura",
    icon: "🪱",
    badge: "Urbalive · Worm Factory 360 · Urban Worm Bag · VermiHut · WormBox",
    description:
      "Torres de bandejas apilables, sistemas de flujo continuo, cuidado de la lombriz roja californiana (Eisenia fetida) y cosecha de humus de lombriz.",
  },
  {
    id: "bokashi-cubos-cocina",
    name: "Compostadoras Bokashi, Cubos y Filtros",
    shortName: "Bokashi y Cubos",
    icon: "🪣",
    badge: "Skaza Organko · Hozelock · OXO · Joseph Joseph · Epica",
    description:
      "Fermentadores anaeróbicos Bokashi con salvado EM, cubos de encimera en acero inoxidable, bolsas compostables EN 13432 y reciclaje orgánico urbano.",
  },
  {
    id: "biotrituradoras-trituradoras",
    name: "Biotrituradoras y Trituradoras de Poda",
    shortName: "Biotrituradoras",
    icon: "🪵",
    badge: "Bosch AXT · Makita UD2500 · Einhell · Black+Decker · Worx",
    description:
      "Biotrituradoras silenciosas de rodillo y turbina, máquinas de cuchillas rápidas y trituradoras de hojas secas para fabricar material marrón estructurante.",
  },
  {
    id: "termometros-medidores-compost",
    name: "Termómetros, Humedad y Medidores de pH",
    shortName: "Termómetros y pH",
    icon: "🌡️",
    badge: "REOTEMP · XLUX T10 · Bluelab · Garden Weasel · Sonkir",
    description:
      "Termómetros de vástago largo para vigilar la fase termófila (55–65 °C), sondas de humedad profunda, medidores digitales de pH y control de problemas.",
  },
  {
    id: "accesorios-aceleradores-compost",
    name: "Aireadores, Tamices, Aceleradores y Abonos",
    shortName: "Accesorios y Abonos",
    icon: "🌱",
    badge: "Compost Crank · Garland · Jobe's · Massó · Fiskars",
    description:
      "Aireadores sacacorchos y de aletas, cribas rotativas, activadores biológicos, té de compost aireado (AACT), purines naturales y aplicaciones en huerta.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
