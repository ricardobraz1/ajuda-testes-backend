import type {
  BackendDispositivo,
  PhoneItem,
  PhoneSpecs,
  BackendCaracteristica,
} from "@/types/phones";

// Mapeamento das características padrões
const specMapping: Record<string, keyof PhoneSpecs> = {
  ram: "ram",
  rom: "storage",
  main_camera: "camera",
  secondary_camera: "secondary_camera",
  tertiary_camera: "tertiary_camera",
  front_camera: "front_camera",
  battery: "battery",
  screen_size: "display",
  benchmark: "benchmark",
  processor: "processor",
  refresh_rate: "refreshRate",
};


// Mapeia as características do backend para o modelo PhoneSpecs
function mapCaracteristicasToSpecs(
  caracteristicas: BackendCaracteristica[]
): PhoneSpecs {
  const specs: Partial<PhoneSpecs> = {};

  caracteristicas.forEach((item) => {
    const tipo = item.caracteristica.tipo?.toLowerCase().trim();
    const descricao = item.caracteristica.descricao;

    const specKey = specMapping[tipo];
    
    if (specKey) {
      // Se a característica está mapeada, usa o mapeamento
      specs[specKey] = descricao;
    } else {
      // Se não estiver mapeado, coloca a chave dinâmica
      specs[tipo] = descricao;
    }
  });

  return specs as PhoneSpecs;
}

// Mapeia um dispositivo para o formato PhoneItem (front-end)
export function mapDispositivoToPhoneItem(
  dispositivo: BackendDispositivo
): PhoneItem {
  return {
    id: dispositivo.idDispositivo,
    title: `${dispositivo.fabricante} ${dispositivo.modelo}`,
    imageUrls: dispositivo.photos.map(photo => photo.src), // Agora pega todas as imagens
    specs: mapCaracteristicasToSpecs(dispositivo.caracteristicas),
  };
}

// Mapeia o PhoneItem para o formato de requisição do backend
export function mapPhoneItemToBackend(
  item: Omit<PhoneItem, "id">
): {
  fabricante: string;
  modelo: string;
  photos: { title: string; src: string }[];
  caracteristicas: { tipo: string; descricao: string }[];
} {
  const [fabricante, ...restoModelo] = item.title.split(" ");
  const modelo = restoModelo.join(" ") || fabricante;

  const caracteristicas = Object.entries(item.specs || {})
    .filter(([_, descricao]) => Boolean(descricao))
    .map(([tipo, descricao]) => ({
      tipo,
      descricao: String(descricao),
    }));

  return {
    fabricante,
    modelo,
    photos: item.imageUrls.map((src, index) => ({
      title: `Imagem ${index + 1}`, // Gerar título dinâmico
      src,
    })),
    caracteristicas,
  };
}
