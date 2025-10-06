export type Hex = `#${string}`;

export interface PhoneSpecs {
  storage?: string; // ROM
  ram?: string;
  camera?: string; // Main Camera
  battery?: string;
  display?: string;
  benchmark?: string;
  processor?: string;
  refreshRate?: string;
  secondary_camera?: string;
  tertiary_camera?: string;
  front_camera?: string;
}

export interface PhoneItem {
  id: string;
  title: string;
  imageUrl?: string;
  specs: PhoneSpecs;
}

interface Foto {
  titulo: string;
  src: string;
}

// Como os dados chegam da API
export interface BackendCaracteristicaAninhada {
  idCaracteristica: string;
  tipo: string;
  descricao: string;
}

export interface BackendCaracteristica {
  idDispositivo: string;
  idCaracteristica: string;
  caracteristica: BackendCaracteristicaAninhada;
}

export interface BackendDispositivo {
  idDispositivo: string;
  fabricante: string;
  modelo: string;
  photos: Foto[];
  caracteristicas: BackendCaracteristica[];
}

// Tipo para o corpo da requisicao da API
export interface CriterioPesquisa {
  tipo: string;
  descricao: string;
}



// tipos para o hook dispositivo
export interface DevicePhoto {
  title: string;
  src: string;
}

export interface DeviceCaracteristica {
  tipo: string;
  descricao: string;
}

export interface Device {
  id: string;
  fabricante: string;
  modelo: string;
  photos: DevicePhoto[];
  caracteristicas: DeviceCaracteristica[];
}
