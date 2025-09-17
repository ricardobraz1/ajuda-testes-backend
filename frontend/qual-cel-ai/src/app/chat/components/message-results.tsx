"use client";

import { PhoneCard } from "./phone-card";
import { PhoneCardSkeleton } from "./phone-card-skeleton";
import type { PhoneItem } from "@/types/phones";

type Props = {
  loading?: boolean;
  items?: PhoneItem[] | null;
  error?: string | null;
};

export function QualCelResults({ loading, items, error }: Props) {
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
        Nada foi encontrado para estes critérios. Tente selecionar menos filtros.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {items.map((it) => (
        <PhoneCard key={it.id} item={it} />
      ))}
    </div>
  );
}
