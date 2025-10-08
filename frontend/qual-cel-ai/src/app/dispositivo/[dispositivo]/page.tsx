"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { PageStatusWrapper } from "@/components/dispositivo/pageStatus/PageStatusWrapper";
import { DispositivoDetalhesView } from "./_components/DispositivoDetalhesView";
import { useDevice } from "@/hooks/useDevice";

export default function DispositivoDetalhes() {
  // O nome da pasta é [dispositivo], então o param é 'dispositivo'
  const params = useParams<{ dispositivo: string }>();
  const id = Array.isArray(params?.dispositivo)
    ? params.dispositivo[0]
    : params?.dispositivo;

  const { loading, error, getById, fetchDetail, dispositivoDetalhado } =
    useDevice();

  // Evita conflito de nome com o param
  const item = (id ? getById(id) : null) || dispositivoDetalhado;

  useEffect(() => {
    if (id && !getById(id)) {
      fetchDetail(id).catch(() => {});
    }
  }, [id, getById, fetchDetail]);

  const aindaCarregando = loading && !item;

  return (
    <PageStatusWrapper
      isLoading={aindaCarregando}
      isError={!!error}
      dispositivo={item ?? undefined}
    >
      {item ? (
        <DispositivoDetalhesView dispositivo={item} />
      ) : (
        !aindaCarregando && <p>Dispositivo não encontrado.</p>
      )}
    </PageStatusWrapper>
  );
}
