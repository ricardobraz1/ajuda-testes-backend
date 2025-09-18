/**
 * @component QualCelConsole
 * @description Renderiza um formulário com seletores que permitem ao usuário definir critérios de busca para um smartphone, como RAM, armazenamento, bateria e desempenho.
 * Ao submeter, o componente formata os filtros selecionados e os envia para um componente pai através da prop `onSubmit`.
 * @param {object} props - As propriedades do componente.
 * @param {(criterios: CriterioPesquisa[]) => void} props.onSubmit - Função de callback executada ao submeter o formulário, passando um array com os critérios selecionados.
 * @returns {JSX.Element} Um formulário com os seletores de filtro e um botão para iniciar a busca.
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CriterioPesquisa } from "@/types/phones";

type Props = {
  onSubmit: (criterios: CriterioPesquisa[]) => void;
};

// Opções para os filtros baseadas em valores comuns de mercado
const filterOptions = {
  ram: ["4", "6", "8", "12", "16"],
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

    // Transforma o estado do componente para o formato que a API espera
    const criteriosParaApi: CriterioPesquisa[] = Object.entries(criterios)
      .filter(([_, valor]) => valor) // Filtra apenas os criterios que foram selecionados
      .map(([tipo, valor]) => ({
        tipo: tipo, // "ram", "rom", etc.
        descricao: valor,
      }));

    onSubmit(criteriosParaApi);
  }

  return (
    <form onSubmit={handleSend} className="w-full space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Filtro de RAM */}
        <div className="grid gap-1.5">
          <Label htmlFor="ram-select">Memória RAM (mínima)</Label>
          <Select onValueChange={(value) => handleSelectChange("ram", value)}>
            <SelectTrigger id="ram-select">
              <SelectValue placeholder="Selecione a RAM" />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.ram.map((v) => (
                <SelectItem key={v} value={v}>
                  {v} GB
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filtro de ROM */}
        <div className="grid gap-1.5">
          <Label htmlFor="rom-select">Armazenamento (mínimo)</Label>
          <Select onValueChange={(value) => handleSelectChange("rom", value)}>
            <SelectTrigger id="rom-select">
              <SelectValue placeholder="Selecione o armazenamento" />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.rom.map((v) => (
                <SelectItem key={v} value={v}>
                  {v} GB
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filtro de Bateria */}
        <div className="grid gap-1.5">
          <Label htmlFor="battery-select">Bateria (mínima)</Label>
          <Select
            onValue-change={(value: string) =>
              handleSelectChange("battery", value)
            }
          >
            <SelectTrigger id="battery-select">
              <SelectValue placeholder="Selecione a bateria" />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.battery.map((v) => (
                <SelectItem key={v} value={v}>
                  {v} mAh
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filtro de Benchmark */}
        <div className="grid gap-1.5">
          <Label htmlFor="benchmark-select">Desempenho (pontos mínimos)</Label>
          <Select
            onValueChange={(value) => handleSelectChange("benchmark", value)}
          >
            <SelectTrigger id="benchmark-select">
              <SelectValue placeholder="Selecione a pontuação" />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.benchmark.map((v) => (
                <SelectItem key={v} value={v}>
                  {Number(v).toLocaleString("pt-BR")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-inherit border-opacity-20">
        <Button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-full h-10 font-bold px-6"
        >
          Buscar Recomendações
        </Button>
      </div>
    </form>
  );
}
