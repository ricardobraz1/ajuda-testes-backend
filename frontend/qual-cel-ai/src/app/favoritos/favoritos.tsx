"use client";

import { useCallback, useMemo, useState } from "react";
import { Loader2, HeartCrack } from "lucide-react";
import { PhoneCard } from "../chat/_components/Phone-card";
import { useFavoritePhones } from "../chat/_hooks/useFavoritePhones";
import type { FavoriteItem } from "@/types/favoritos";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function FavoritosContent() {
  const {
    favoritos,
    isLoading,
    isError,
    removerFavorito,
    isMutating,
  } = useFavoritePhones();

  const [selectedFavorite, setSelectedFavorite] = useState<FavoriteItem | null>(
    null
  );

  const hasFavorites = favoritos.length > 0;

  const handleToggleFavorite = useCallback(
    (idDispositivo: string, _historicoId?: string) => {
      void _historicoId;
      const favorite = favoritos.find(
        (fav) => fav.dispositivo.id === idDispositivo
      );
      if (favorite) {
        setSelectedFavorite(favorite);
      }
    },
    [favoritos]
  );

  const handleConfirmRemoval = useCallback(async () => {
    if (!selectedFavorite) return;
    try {
      await removerFavorito(selectedFavorite.dispositivo.id);
    } finally {
      setSelectedFavorite(null);
    }
  }, [removerFavorito, selectedFavorite]);

  const emptyState = useMemo(
    () => (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-rose-200 bg-white/70 p-10 text-center shadow-sm">
        <HeartCrack className="h-12 w-12 text-rose-400" />
        <h2 className="text-xl font-semibold text-[#001428]">
          Nenhum favorito por aqui
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Assim que você favoritar um dispositivo nas recomendações do chat,
          ele aparece nesta lista para acessar rapidamente.
        </p>
      </div>
    ),
    []
  );

  return (
    <main className="min-h-screen bg-[#f5f3f1] px-4 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="text-sm font-semibold uppercase tracking-wide text-rose-500">
            Seus favoritos
          </span>
          <h1 className="text-3xl font-bold text-[#001428]">
            Moto Match ❤️
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Gerencie os aparelhos que você marcou como favoritos durante suas
            conversas com a Moto Match AI. Remover um item daqui também o tira
            da lista de favoritos do chat.
          </p>
        </header>

        {isLoading && (
          <div className="flex items-center gap-2 rounded-xl bg-white p-6 shadow-sm">
            <Loader2 className="h-5 w-5 animate-spin text-rose-500" />
            <span className="text-sm text-muted-foreground">
              Carregando seus favoritos...
            </span>
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            Não foi possível carregar seus favoritos agora. Tente novamente em
            instantes.
          </div>
        )}

        {!isLoading && !isError && !hasFavorites && emptyState}

        {hasFavorites && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favoritos.map((fav) => (
              <PhoneCard
                key={fav.idFavorito}
                item={fav.dispositivo}
                onToggleFavorite={handleToggleFavorite}
                disableFavorite={isMutating}
              />
            ))}
          </section>
        )}
      </div>

      <AlertDialog
        open={Boolean(selectedFavorite)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedFavorite(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remover este dispositivo dos favoritos?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Ao confirmar, o aparelho{" "}
              <span className="font-semibold text-[#001428]">
                {selectedFavorite?.dispositivo.title}
              </span>{" "}
              sairá da sua lista de favoritos e do histórico no chat.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating}>
              Manter
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-500 hover:bg-rose-600"
              onClick={handleConfirmRemoval}
              disabled={isMutating}
            >
              {isMutating ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Removendo...
                </span>
              ) : (
                "Remover"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
