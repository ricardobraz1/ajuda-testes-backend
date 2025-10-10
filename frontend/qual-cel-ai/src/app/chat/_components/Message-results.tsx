/**
 * @component QualCelResults
 * @description Componente responsável por renderizar a seção de resultados da busca de celulares. Ele gerencia a exibição condicional com base no estado da aplicação (carregando, erro, sucesso ou sem resultados).
 * @param {object} props - As propriedades do componente.
 * @param {boolean} [props.loading] - Se `true`, exibe os skeletons de carregamento (`PhoneCardSkeleton`).
 * @param {PhoneItem[] | null} [props.items] - Array com os celulares encontrados para renderizar os cards (`PhoneCard`).
 * @param {string | null} [props.error] - Se presente, exibe uma mensagem de erro.
 * @returns {JSX.Element} A UI correspondente ao estado atual: uma grade de skeletons, uma mensagem de erro, uma mensagem de "nada encontrado" ou a grade de resultados.
 */
"use client";

import { PhoneCard } from "./Phone-card";
import { PhoneCardSkeleton } from "./Phone-card-skeleton";
import type { PhoneItem } from "@/types/phones";

type Props = {
  loading?: boolean;
  items?: PhoneItem[] | null;
  error?: string | null;
  onToggleFavorite: (id: string, historicoId?: string) => void;
  isTogglingFavorite?: boolean;
};

export function MessageResults({
  loading,
  items,
  error,
  onToggleFavorite,
  isTogglingFavorite,
}: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <PhoneCardSkeleton />
        <PhoneCardSkeleton />
        <PhoneCardSkeleton />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-500">{error}</p>;
  }

  if (!items || items.length === 0) {
    return (
      <p className="text-sm">
        Nada foi encontrado para estes critérios. Tente selecionar menos
        filtros.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {items.map((it) => (
        <PhoneCard
          key={it.id}
          item={it}
          onToggleFavorite={onToggleFavorite}
          disableFavorite={isTogglingFavorite}
        />
      ))}
    </div>
  );
}
