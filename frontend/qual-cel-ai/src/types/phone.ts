export type Hex = `#${string}`;

export interface ColorVariant {
  name: string;
  hex: Hex;
}

export interface PhoneSpecs {
  storage: string;
  ram?: string;
  camera?: string;
  battery?: string;
  display?: string;
  chipset?: string;
  extras?: string[];
}

export interface PhoneItem {
  id: string;
  title: string;
  badge?: string;
  imageUrl: string;
  colors?: ColorVariant[];
  specs: PhoneSpecs;
  ctaLabel?: string;
  compareLabel?: string;
}

export type PhoneCategory = "best" | "launch" | "top";
