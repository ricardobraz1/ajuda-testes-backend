"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { FilterKey } from "@/lib/api";

type Props = {
  onApply: (filters: FilterKey[]) => void;
  className?: string;
};

export function QualCelFilters({ onApply, className }: Props) {
  const [selected, setSelected] = useState<Record<FilterKey, boolean>>({
    good_camera: true,
    big_battery: false,
    performance: false,
    nice_display: true,
    has_5g: true,
    has_nfc: false,
  });

  function toggle(k: FilterKey, v: boolean) {
    setSelected((s) => ({ ...s, [k]: v }));
  }

  function apply() {
    const keys = (Object.keys(selected) as FilterKey[]).filter((k) => selected[k]);
    onApply(keys);
  }

  const item = (
    key: FilterKey,
    title: string,
    desc: string
  ) => (
    <div className="flex gap-3">
      <Checkbox
        id={key}
        checked={selected[key]}
        onCheckedChange={(v) => toggle(key, Boolean(v))}
      />
      <div>
        <Label htmlFor={key} className="text-[#001428] cursor-pointer">{title}</Label>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </div>
  );

  return (
    <div className={className}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6">
        <p className="text-sm font-medium text-[#001428] mb-3">
          Marque as características que lhe interessam em um dispositivo:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {item("good_camera", "Boa câmera", "Fotos nítidas, sensor principal 50MP+")}
          {item("big_battery", "Bateria grande", "Autonomia para o dia inteiro (5000 mAh)")}
          {item("performance", "Desempenho", "Uso pesado/jogos sem engasgos")}
          {item("nice_display", "Boa tela", "90/120Hz, cores e brilho melhores")}
          {item("has_5g", "5G", "Compatível com redes 5G")}
          {item("has_nfc", "NFC", "Pagamentos por aproximação")}
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            onClick={apply}
            className="bg-[#001428] hover:bg-[#001428]/90 text-white rounded-md"
          >
            Buscar recomendações
          </Button>
        </div>
      </div>
    </div>
  );
}
