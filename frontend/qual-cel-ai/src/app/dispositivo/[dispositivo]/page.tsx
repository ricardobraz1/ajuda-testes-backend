"use client";

import { PageStatusWrapper } from "@/components/dispositivo/pageStatus/PageStatusWrapper";
import { DispositivoDetalhesView } from "./_components/DispositivoDetalhesView";
import { useDispositivoDetalhes } from "./_hooks/useDispositivoDetalhes";

/**
 * Componente principal da página de detalhes de um dispositivo (`/dispositivo/[id]`).
 *
 * Este componente atua como um "Container Component" ou "orquestrador". Sua única
 * responsabilidade é conectar a lógica de busca de dados com a camada de apresentação,
 * delegando as tarefas complexas para outros módulos especializados:
 *
 * 1. **`useDispositivoDetalhes`**: Hook customizado que encapsula toda a lógica de
 * busca e estado dos dados (encontrar o dispositivo, isLoading, isError).
 * 2. **`PageStatusWrapper`**: Componente que lida com a renderização dos
 * diferentes estados da UI (carregamento, erro ou conteúdo não encontrado).
 * 3. **`DispositivoDetalhesView`**: Componente de apresentação que renderiza a UI
 * do "caminho feliz" quando os dados do dispositivo estão prontos.
 *
 * @returns {JSX.Element} O componente wrapper que gerencia e renderiza o estado apropriado da página.
 */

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
