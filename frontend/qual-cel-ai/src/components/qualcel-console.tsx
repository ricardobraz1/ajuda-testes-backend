"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FilterKey } from "@/lib/api";

type Props = {
  onSubmit: (query: string, filters: FilterKey[]) => void;
};

const ALL_FILTERS: { key: FilterKey; title: string; desc: string }[] = [
  { key: "good_camera",  title: "Boa câmera",     desc: "Fotos nítidas (50MP+)" },
  { key: "big_battery",  title: "Bateria grande", desc: "Autonomia 5000 mAh" },
  { key: "performance",  title: "Desempenho",     desc: "Uso pesado/jogos" },
  { key: "nice_display", title: "Boa tela",       desc: "90/120Hz, brilho" },
  { key: "has_5g",       title: "5G",             desc: "Compatível com 5G" },
  { key: "has_nfc",      title: "NFC",            desc: "Pagamentos por aproximação" },
];

export function QualCelConsole({ onSubmit }: Props) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<FilterKey, boolean>>({
    good_camera: false,
    big_battery: false,
    performance: false,
    nice_display: false,
    has_5g: false,
    has_nfc: false,
  });

  function toggle(k: FilterKey, v: boolean) {
    setSelected((s) => ({ ...s, [k]: v }));
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const filters = (Object.keys(selected) as FilterKey[]).filter((k) => selected[k]);
    onSubmit(query, filters);
  }

  return (
    <div className="w-full">
      {/* filtros */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {ALL_FILTERS.map((f) => (
          <div key={f.key} className="flex gap-3">
            <Checkbox
              id={f.key}
              checked={selected[f.key]}
              onCheckedChange={(v) => toggle(f.key, Boolean(v))}
            />
            <div>
              <Label htmlFor={f.key} className="text-[#001428] cursor-pointer">{f.title}</Label>
              <p className="text-xs text-gray-500">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* input+botão como na imagem */}
      <form onSubmit={handleSend} className="flex gap-2">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-1 resize-none h-10 min-h-10 max-h-28"
        />
        <Button
          type="submit"
          className="bg-[#001428] hover:bg-[#001428]/90 text-white rounded-md h-10"
        >
          Enviar
        </Button>
      </form>
    </div>
  );
}
