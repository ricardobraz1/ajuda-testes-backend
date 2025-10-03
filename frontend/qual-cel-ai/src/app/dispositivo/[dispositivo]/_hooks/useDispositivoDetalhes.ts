"use client";

import { useParams } from "next/navigation";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";

export function useDispositivoDetalhes() {
  const { dispositivos, isLoading, isError } = useDispositivosContext();
  const params = useParams();
  const idDispositivo = params?.dispositivo as string;

  const dispositivo = dispositivos.find((d) => d.id === idDispositivo);

  return { dispositivo, isLoading, isError };
}
