"use client";

import { PageStatusWrapper } from "@/components/dispositivo/pageStatus/PageStatusWrapper";
import { DispositivoDetalhesView } from "./_components/DispositivoDetalhesView";
import { useDispositivoDetalhes } from "./_hooks/useDispositivoDetalhes";

export default function DispositivoDetalhes() {
  const { dispositivo, isLoading, isError } = useDispositivoDetalhes();

  return (
    <PageStatusWrapper
      isLoading={isLoading}
      isError={isError}
      dispositivo={dispositivo}
    >
      {dispositivo && <DispositivoDetalhesView dispositivo={dispositivo} />}
    </PageStatusWrapper>
  );
}
