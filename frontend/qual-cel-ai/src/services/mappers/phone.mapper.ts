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
  caracteristicas: BackendCaracteristica[]
): PhoneSpecs {
  const specs: Partial<PhoneSpecs> = {};

  caracteristicas.forEach((item) => {
    const tipo = item.caracteristica.tipo?.toLowerCase().trim();
    const descricao = item.caracteristica.descricao;

    const specKey = specMapping[tipo];
    if (specKey) specs[specKey] = descricao;
  });

  return specs as PhoneSpecs;
}

export function mapDispositivoToPhoneItem(
  dispositivo: BackendDispositivo
): PhoneItem {
  return {
    id: String(dispositivo.idDispositivo ?? ""),
    title: `${dispositivo.fabricante ?? ""} ${dispositivo.modelo ?? ""}`.trim(),
    imageUrl: dispositivo.photos?.[0]?.src ?? "/placeholder-phone.png",
    specs: mapCaracteristicasToSpecs(dispositivo.caracteristicas ?? []),
  };
}
