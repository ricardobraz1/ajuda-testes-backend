"use client";

import { useCallback, useState } from "react";

/**
 * Hook responsável por gerenciar o estado local de favoritos dos dispositivos.
 * Mantemos apenas os IDs favoritos para facilitar comparações e evitar duplicidades.
 */
export function useFavoritePhones() {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const toggleFavorite = useCallback((phoneId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(phoneId)) {
        next.delete(phoneId);
      } else {
        next.add(phoneId);
      }
      return next;
    });
  }, []);

  return { favoriteIds, toggleFavorite };
}

