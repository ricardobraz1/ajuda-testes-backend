"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { PhoneItem, ColorVariant } from "@/types/phone";

type Props = {
  item: PhoneItem;
  onCTAClick?: (id: string) => void;
  onCompareClick?: (id: string) => void;
  onColorSelect?: (id: string, color: ColorVariant) => void;
};

export function PhoneCard({ item, onCTAClick, onCompareClick, onColorSelect }: Props) {
  const [selectedColor, setSelectedColor] = useState<ColorVariant | null>(item.colors?.[0] ?? null);

  function handleColor(c: ColorVariant) {
    setSelectedColor(c);
    onColorSelect?.(item.id, c);
  }

  return (
    <Card className="w-72 bg-white border border-gray-200 rounded-2xl shadow-sm scroll-m-2">
      <CardHeader className="space-y-2">
        {item.badge && (
          <span className="inline-block text-[11px] font-extrabold text-[#92992f] bg-[#f5f3f1] px-2 py-1 rounded">
            {item.badge}
          </span>
        )}
        <h3 className="text-[#001428] font-semibold text-sm leading-snug">
          {item.title}
        </h3>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-3">
        <div className="h-36 grid place-items-center">
          <Image
            src={item.imageUrl}
            alt={item.title}
            width={160}
            height={160}
            className="object-contain h-36 w-auto"
          />
        </div>

        {!!item.colors?.length && (
          <div className="flex flex-wrap gap-2">
            {item.colors.map((c) => (
              <button
                key={c.name}
                onClick={() => handleColor(c)}
                className={`flex items-center gap-2 px-2 py-1 rounded-md border text-xs ${
                  selectedColor?.name === c.name
                    ? "outline outline-2 outline-[#001428] border-gray-300"
                    : "border-gray-300"
                }`}
                title={c.name}
                aria-label={`Cor ${c.name}`}
              >
                <span
                  className="h-4 w-4 rounded border border-gray-300"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="text-[#001428]">{c.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Especificações no lugar do preço */}
        <ul className="w-full text-sm text-[#001428] space-y-1">
          {item.specs.storage && <li><strong>Armazenamento:</strong> {item.specs.storage}</li>}
          {item.specs.ram && <li><strong>RAM:</strong> {item.specs.ram}</li>}
          {item.specs.camera && <li><strong>Câmeras:</strong> {item.specs.camera}</li>}
          {item.specs.display && <li><strong>Tela:</strong> {item.specs.display}</li>}
          {item.specs.battery && <li><strong>Bateria:</strong> {item.specs.battery}</li>}
          {item.specs.chipset && <li><strong>Chipset:</strong> {item.specs.chipset}</li>}
          {!!item.specs.extras?.length && (
            <li className="flex flex-wrap gap-1 pt-1">
              {item.specs.extras.map((e, i) => (
                <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                  {e}
                </span>
              ))}
            </li>
          )}
        </ul>

        <Button
          className="w-full h-10 rounded-full bg-[#ff554d] hover:bg-[#e44b44] text-white font-bold"
          onClick={() => onCTAClick?.(item.id)}
        >
          {item.ctaLabel ?? "Comprar"}
        </Button>

        <button
          className="text-[#55a7f1] text-xs underline"
          onClick={() => onCompareClick?.(item.id)}
        >
          {item.compareLabel ?? "Compare este produto"}
        </button>
      </CardContent>
    </Card>
  );
}
