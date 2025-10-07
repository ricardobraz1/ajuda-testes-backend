"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import type { PhoneItem } from "@/types/phones";
import { getDispositivoById } from "../../../../services/dispositivoDetalhes.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";

export function useDispositivoDetalhes() {
  const params = useParams();
  const idDispositivo = params?.dispositivo as string;

  // Estado local para este hook
  const [dispositivo, setDispositivo] = useState<PhoneItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    // Sem ID na URL, não faz nada.
    if (!idDispositivo) {
      setIsLoading(false);
      setIsError(true); // Considera um erro se não há ID
      return;
    }

    async function fetchDispositivo() {
      setIsLoading(true);
      setIsError(false);
      setDispositivo(null); // Limpa o estado anterior

      try {
        // Usa a nova função de service para buscar o aparelho específico
        const backendDispositivo = await getDispositivoById(idDispositivo);

        // Mapeia a resposta da API para o formato que o frontend espera
        const frontendDispositivo =
          mapDispositivoToPhoneItem(backendDispositivo);

        setDispositivo(frontendDispositivo);
      } catch (error) {
        console.error(error);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDispositivo();
  }, [idDispositivo]);

  return { dispositivo, isLoading, isError };
}
