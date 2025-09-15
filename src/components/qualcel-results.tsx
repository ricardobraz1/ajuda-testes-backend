"use client";

import { useState } from "react";
import { PhoneCard } from "@/components/phone-card";
import { PhoneCardSkeleton } from "@/components/phone-card-skeleton";
import type { PhoneItem } from "@/types/phone";

type Props = {
  loading?: boolean;
  items?: PhoneItem[] | null;
  error?: string | null;
};

export function QualCelResults({ loading, items, error }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PhoneCardSkeleton />
        <PhoneCardSkeleton />
        <PhoneCardSkeleton />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!items || items.length === 0) {
    return <p className="text-sm text-gray-500">Nada encontrado para esses critérios.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((it) => (
        <PhoneCard key={it.id} item={it} />
      ))}
    </div>
  );
}
