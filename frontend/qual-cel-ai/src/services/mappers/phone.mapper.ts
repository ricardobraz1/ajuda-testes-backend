import type {
  BackendDispositivo,
  PhoneItem,
  PhoneSpecs,
  BackendCaracteristica,
} from "@/types/phones";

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

function mapCaracteristicasToSpecs(
  caracteristicas: BackendCaracteristica[] | null | undefined
): PhoneSpecs {
  const specs: Partial<PhoneSpecs> = {};

  // MUDANÇA 1: Garante que 'caracteristicas' seja um array antes do loop
  // Se 'caracteristicas' for null ou undefined, usamos um array vazio [].
  (caracteristicas || []).forEach((item) => {
    // Adicionamos optional chaining (?) para segurança extra
    const tipo = item.caracteristica?.tipo?.toLowerCase().trim();
    const descricao = item.caracteristica?.descricao;

    if (tipo && descricao) {
      const specKey = specMapping[tipo];
      if (specKey) {
        specs[specKey] = descricao;
      } else {
        specs[tipo] = descricao;
      }
    }
  });

  return specs as PhoneSpecs;
}

export function mapDispositivoToPhoneItem(
  dispositivo: BackendDispositivo
): PhoneItem {
  const phoneItem: PhoneItem = {
    id: dispositivo.idDispositivo,
    title: `${dispositivo.fabricante} ${dispositivo.modelo}`,
    // MUDANÇA 2: Garante que 'photos' seja um array antes de mapear
    // Se 'dispositivo.photos' for null ou undefined, usamos um array vazio [].
    imageUrls: (dispositivo.photos || []).map((photo) => photo.src),
    specs: mapCaracteristicasToSpecs(dispositivo.caracteristicas),
  };

  if (typeof dispositivo.matchScore === "number") {
    phoneItem.matchScore = dispositivo.matchScore;
  }

  if (dispositivo.historicoId) {
    phoneItem.historicoId = dispositivo.historicoId;
  }

  if (typeof dispositivo.isFavorite === "boolean") {
    phoneItem.isFavorite = dispositivo.isFavorite;
  }

  if (dispositivo.favoriteId) {
    phoneItem.favoriteId = dispositivo.favoriteId;
  }

  return phoneItem;
}

export function mapPhoneItemToBackend(item: Omit<PhoneItem, "id">): {
  fabricante: string;
  modelo: string;
  photos: { title: string; src: string }[];
  caracteristicas: { tipo: string; descricao: string }[];
} {
  const [fabricante, ...restoModelo] = item.title.split(" ");
  const modelo = restoModelo.join(" ") || fabricante;

  const caracteristicas = Object.entries(item.specs || {})
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .filter(([_, descricao]) => Boolean(descricao))
    .map(([tipo, descricao]) => ({
      tipo,
      descricao: String(descricao),
    }));

  return {
    fabricante,
    modelo,
    // Garante que imageUrls seja um array antes de mapear
    photos: (item.imageUrls || []).map((src, index) => ({
      title: `Imagem ${index + 1}`,
      src,
    })),
    caracteristicas,
  };
}
