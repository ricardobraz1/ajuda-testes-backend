"use client";

import { PageStatusWrapper } from "@/components/dispositivo/pageStatus/PageStatusWrapper";
import { DispositivoDetalhesView } from "./_components/DispositivoDetalhesView";
import { useParams } from "next/navigation";
import { useDevice } from "@/hooks/useDevice";

/**
 * Componente principal da página de detalhes de um dispositivo (`/dispositivo/[id]`).
 *
 * Este componente utiliza o hook `useDevice` para acessar a lista de dispositivos
 * do chat e também os dispositivos filtrados pela pesquisa.
 */
export default function DispositivoDetalhes() {
  const { id } = useParams();
  const { devices, loading, error } = useDevice();

  // Busca o dispositivo pelo ID na lista de dispositivos (já unificada no hook)
  const dispositivo = id ? devices.find((d) => d.id === id) : undefined;
  console.log(dispositivo)

  return (
    <PageStatusWrapper
      isLoading={loading}
      isError={!!error}
      dispositivo={dispositivo}
    >
      {dispositivo ? (
        <DispositivoDetalhesView dispositivo={dispositivo} />
      ) : (
        !loading && <p>Dispositivo não encontrado.</p>
      )}
    </PageStatusWrapper>
  );
}
