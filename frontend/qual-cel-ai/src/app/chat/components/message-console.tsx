/**
 * @component QualCelConsole
 * @description Um formulário interativo que funciona como o console de entrada do usuário.
 * Renderiza uma série de seletores (dropdowns) para que o usuário possa escolher critérios de
 * filtragem para a busca de smartphones. O componente gerencia o estado interno dos filtros
 * selecionados e, ao submeter, formata e envia esses dados para o componente pai.
 * @param {object} props - As propriedades do componente.
 * @param {(criterios: CriterioPesquisa[]) => void} props.onSubmit - Função de callback executada quando o formulário é enviado.
 * Ela "levanta o estado" (lifts state up), passando os critérios selecionados e formatados para o componente pai.
 * @returns {JSX.Element} Um elemento de formulário estilizado como uma barra de input, contendo os seletores e um botão de envio.
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CriterioPesquisa } from "@/types/phones";
import { SendHorizonal } from "lucide-react";

type Props = {
  onSubmit: (criterios: CriterioPesquisa[]) => void;
};

const filterOptions = {
  ram: ["4", "6", "8", "12"],
  rom: ["64", "128", "256", "512"],
  battery: ["4000", "4500", "5000", "6000"],
  benchmark: ["400000", "700000", "1000000", "1500000"],
};

export function QualCelConsole({ onSubmit }: Props) {
  const [criterios, setCriterios] = useState<Record<string, string>>({
    ram: "",
    rom: "",
    battery: "",
    benchmark: "",
  });

  function handleSelectChange(tipo: keyof typeof filterOptions, valor: string) {
    setCriterios((prev) => ({ ...prev, [tipo]: valor }));
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const criteriosParaApi: CriterioPesquisa[] = Object.entries(criterios)
      .filter(([_, valor]) => valor)
      .map(([tipo, valor]) => ({ tipo, descricao: valor }));

    if (criteriosParaApi.length === 0) {
      // Poderia usar um toast aqui para uma melhor UX
      alert("Selecione pelo menos um filtro para buscar.");
      return;
    }

    onSubmit(criteriosParaApi);
  }

  return (
    <form
      onSubmit={handleSend}
      className="flex items-center gap-2 w-full bg-white rounded-2xl border p-2 shadow-sm"
    >
      <Select onValueChange={(v) => handleSelectChange("ram", v)}>
        <SelectTrigger className="flex-1 min-w-0">
          <SelectValue placeholder="RAM" />
        </SelectTrigger>
        <SelectContent>
          {filterOptions.ram.map((v) => (
            <SelectItem key={v} value={v}>
              {v} GB
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select onValueChange={(v) => handleSelectChange("rom", v)}>
        <SelectTrigger className="flex-1 min-w-0">
          <SelectValue placeholder="Armazenamento" />
        </SelectTrigger>
        <SelectContent>
          {filterOptions.rom.map((v) => (
            <SelectItem key={v} value={v}>
              {v} GB
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select onValueChange={(v) => handleSelectChange("battery", v)}>
        <SelectTrigger className="flex-1 min-w-0">
          <SelectValue placeholder="Bateria" />
        </SelectTrigger>
        <SelectContent>
          {filterOptions.battery.map((v) => (
            <SelectItem key={v} value={v}>
              {v} mAh
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select onValueChange={(v) => handleSelectChange("benchmark", v)}>
        <SelectTrigger className="flex-1 min-w-0">
          <SelectValue placeholder="Desempenho" />
        </SelectTrigger>
        <SelectContent>
          {filterOptions.benchmark.map((v) => (
            <SelectItem key={v} value={v}>
              {Number(v).toLocaleString("pt-BR")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        type="submit"
        size="icon"
        className="rounded-full text-white font-semibold
             bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
             bg-[length:200%_200%] animate-gradient-move
             transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <SendHorizonal className="h-4 w-4" />
      </Button>
    </form>
  );
}
