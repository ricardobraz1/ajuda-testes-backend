/**
 * @component PhoneCard
 * @description Componente de UI reutilizável que renderiza um card para exibir as informações resumidas de um smartphone.
 * @param {object} props - As propriedades do componente.
 * @param {PhoneItem} props.item - Objeto contendo os dados do celular a ser exibido (título, imagem, especificações).
 * @returns {JSX.Element} Um card de produto com imagem, uma lista de especificações principais e um botão de ação.
 */
"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Smartphone } from "lucide-react";
import type { PhoneItem } from "@/types/phones";
import { useRouter } from "next/navigation";

type Props = {
  item: PhoneItem;
  onToggleFavorite: (id: string, historicoId?: string) => void;
  disableFavorite?: boolean;
};

export function PhoneCard({
  item,
  onToggleFavorite,
  disableFavorite = false,
}: Props) {
  const router = useRouter();

  const verDetalhesDispositivo = (id: string) => {
    if (!id || id === "undefined" || id === "null") {
      console.warn("ID inválido, não foi possível abrir detalhes:", id);
      return;
    }
    router.push(`/dispositivo/${id}`);
  };

  return (
    <Card className="w-full bg-[#f5f3f1] border border-gray-200 rounded-2xl shadow-sm scroll-m-2 overflow-hidden flex flex-col transition-transform duration-300 hover:scale-[1.02] hover:border-gray-300">
      <CardHeader className="p-2">
        <h3 className="text-[#001428] font-semibold text-sm leading-snug">
          {item.title}
        </h3>
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id, item.historicoId)}
          aria-label={
            item.isFavorite
              ? "Remover dos favoritos"
              : "Adicionar aos favoritos"
          }
          aria-pressed={item.isFavorite ? "true" : "false"}
          aria-busy={disableFavorite ? "true" : undefined}
          disabled={disableFavorite}
          className="mt-1 inline-flex items-center gap-1 text-rose-500 transition-colors hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f3f1] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Heart
            size={18}
            fill={item.isFavorite ? "currentColor" : "none"}
            aria-hidden="true"
          />
          <span className="text-xs font-medium">
            {item.isFavorite ? "Favorito" : "Favoritar"}
          </span>
        </button>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-2 p-2 flex-1">
        {/* Imagem com clique para ver detalhes */}
        <div
          className="relative h-36 w-full bg-white/100 rounded-md cursor-pointer"
          onClick={() => verDetalhesDispositivo(item.id)}
        >
          {item.imageUrls[0] ? (
            <Image
              src={item.imageUrls[0]}
              alt={item.title}
              fill
              className="object-contain p-2"
              sizes="(max-width: 768px) 100vw,
                    (max-width: 1200px) 50vw,
                    33vw"
              priority
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Smartphone size={40} />
              <span className="text-xs">Imagem indisponível</span>
            </div>
          )}
        </div>

        {/* Especificações resumidas */}
        <ul className="w-full text-sm text-[#001428] space-y-1">
          {item.specs.camera && (
            <li>
              <strong>Câmera Principal:</strong> {item.specs.camera} MP
            </li>
          )}
          {item.specs.ram && (
            <li>
              <strong>RAM:</strong> {item.specs.ram} GB
            </li>
          )}
          {item.specs.storage && (
            <li>
              <strong>Armazenamento:</strong> {item.specs.storage} GB
            </li>
          )}
          {item.specs.battery && (
            <li>
              <strong>Bateria:</strong> {item.specs.battery} mAh
            </li>
          )}
        </ul>

        {/* Botão que também leva para os detalhes */}
        <div className="mt-auto w-full pt-2 flex justify-center">
          <Button
            onClick={() => verDetalhesDispositivo(item.id)}
            className="w-[60%] h-10 rounded-full font-bold
              bg-transparent border-2 border-[#001428]/8 text-[#001428]
              transition-all duration-200 
              hover:bg-gradient-to-r
              hover:from-orange-500
              hover:via-pink-500
              hover:to-blue-500
              hover:text-white
              hover:border-transparent
              bg-clip-padding
              active:scale-95"
          >
            Ver Especificações
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
