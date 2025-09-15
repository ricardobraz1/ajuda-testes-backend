import type { PhoneItem } from "@/types/phone";

// --- MOCK com os celulares disponíveis ---
const MOCK: PhoneItem[] = [
  {
    id: "g15",
    title: "Smartphone Motorola Moto g15 128GB",
    //badge: "MESSYAS RECOMENDA",
    imageUrl: "/moto-g15.png",
    colors: [
      { name: "Azul Claro", hex: "#9ED3D6" },
      { name: "Azul Escuro", hex: "#0B1B3B" }
    ],
    specs: {
      storage: "128 GB",
      ram: "6 GB",
      camera: "50 MP + 8 MP + 2 MP",
      display: "6.5\" 90Hz",
      battery: "5000 mAh",
      extras: ["5G", "Dual SIM"]
    },
    ctaLabel: "Comprar",
    compareLabel: "Compare este produto"
  },
  {
    id: "g35",
    title: "Smartphone Motorola Moto g35 5G 128GB",
    //badge: "MESSYAS RECOMENDA",
    imageUrl: "/moto-g35.png",
    colors: [
      { name: "Grafite", hex: "#1F1F1F" },
      { name: "Verde", hex: "#0A6D3A" }
    ],
    specs: {
      storage: "128 GB",
      ram: "8 GB",
      camera: "50 MP + 2 MP",
      display: "6.5\" 120Hz",
      battery: "5000 mAh",
      extras: ["5G", "NFC"]
    }
  },
  {
    id: "g05",
    title: "Smartphone Motorola Moto g05 128GB",
    //badge: "ATÉ R$ 450 OFF",
    imageUrl: "/moto-g05.png",
    colors: [
      { name: "Cinza", hex: "#8A9499" },
      { name: "Azul", hex: "#475569" }
    ],
    specs: {
      storage: "128 GB",
      ram: "4 GB",
      camera: "50 MP",
      display: "6.6\" 90Hz",
      battery: "5000 mAh",
      extras: ["Dual SIM"]
    }
  }
];

// --- Tipos das opções do checklist ---
export type FilterKey =
  | "good_camera"
  | "big_battery"
  | "performance"
  | "nice_display"
  | "has_5g"
  | "has_nfc";

// --- Função principal de recomendação (chat + filtros) ---
export async function recommend(query: string, filters: FilterKey[]): Promise<PhoneItem[]> {
  const text = (query ?? "").toLowerCase();

  const keywords = {
    camera: /(câmera|camera|foto|selfie)/,
    bateria: /(bateria|autonomia)/,
    jogo: /(jogo|gaming|desempenho|performance)/,
    tela: /(tela|display|hz|brilho)/,
    nfc: /\bnfc\b/,
    g5: /\b5g\b/
  };

  const baseScore = (p: PhoneItem) => {
    let s = 0;
    if (filters.includes("has_5g") && p.specs.extras?.includes("5G")) s += 2;
    if (filters.includes("has_nfc") && p.specs.extras?.includes("NFC")) s += 1;
    if (filters.includes("big_battery") && /5000\s*mAh/i.test(p.specs.battery ?? "")) s += 1;
    if (filters.includes("nice_display") && /90|120Hz/.test(p.specs.display ?? "")) s += 1;
    if (filters.includes("good_camera") && /50\s*MP/.test(p.specs.camera ?? "")) s += 1;
    return s;
  };

  const textBonus = (p: PhoneItem) => {
    let s = 0;
    if (keywords.camera.test(text) && /50\s*MP/.test(p.specs.camera ?? "")) s += 1;
    if (keywords.bateria.test(text) && /5000\s*mAh/i.test(p.specs.battery ?? "")) s += 1;
    if (keywords.jogo.test(text) && /(Snapdragon|Dimensity|8\s*GB)/i.test(`${p.specs.chipset} ${p.specs.ram}`)) s += 1;
    if (keywords.tela.test(text) && /90|120Hz/.test(p.specs.display ?? "")) s += 1;
    if (keywords.nfc.test(text) && p.specs.extras?.includes("NFC")) s += 1;
    if (keywords.g5.test(text) && p.specs.extras?.includes("5G")) s += 1;
    return s;
  };

  return [...MOCK]
    .sort((a, b) => (baseScore(b) + textBonus(b)) - (baseScore(a) + textBonus(a)))
    .slice(0, 3);
}
