/**
 * @component QualCelConsole
 * @description Um formulário interativo que funciona como o console de entrada do usuário.
 * Renderiza uma série de seletores (dropdowns) e um campo de texto para que o usuário possa escolher
 * e descrever critérios de filtragem para a busca de smartphones.
 * @param {object} props - As propriedades do componente.
 * @param {(criterios: CriterioPesquisa[]) => void} props.onSubmit - Função de callback executada quando o formulário é enviado.
 * @returns {JSX.Element} Um elemento de formulário estilizado como uma barra de input.
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CriterioPesquisa } from "@/types/phones";
import { SendHorizonal, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { callGeminiToFilters } from "@/app/api/gemini/gemini";

type Props = {
  onSubmit: (criterios: CriterioPesquisa[]) => void;
};

const filterMappings = {
  ram: [
    { value: "4", label: "4 GB" },
    { value: "6", label: "6 GB" },
    { value: "8", label: "8 GB" },
    { value: "12", label: "12 GB" },
  ],
  rom: [
    { value: "64", label: "64 GB" },
    { value: "128", label: "128 GB" },
    { value: "256", label: "256 GB" },
    { value: "512", label: "512 GB" },
  ],
  battery: [
    { value: "4000", label: "Uso leve" },
    { value: "4500", label: "Uso moderado" },
    { value: "5000", label: "Dia todo de uso" },
    { value: "6000", label: "Mais de um dia" },
  ],
  benchmark: [
    { value: "400000", label: "Básico" },
    { value: "700000", label: "Intermediário" },
    { value: "1000000", label: "Avançado" },
    { value: "1500000", label: "Topo de Linha" },
  ],
};

const placeholderMap: Record<string, string> = {
  ram: "RAM",
  rom: "Armazenamento",
  battery: "Bateria",
  benchmark: "Desempenho",
};

const tooltips: Record<string, Record<string, string>> = {
  ram: {
    "4": "Uso básico de apps e mensagens.",
    "6": "Uso moderado com apps multitarefas.",
    "8": "Roda a maioria dos apps e jogos leves.",
    "12": "Excelente para multitarefa intensa e jogos pesados.",
  },
  rom: {
    "64": "Espaço suficiente para apps e fotos básicas.",
    "128": "Armazenamento para fotos, apps e alguns vídeos.",
    "256": "Espaço amplo para vídeos, apps pesados e fotos.",
    "512": "Muita capacidade, ideal para uso avançado e arquivos grandes.",
  },
  battery: {
    "4000": "Uso leve, um dia de bateria.",
    "4500": "Uso moderado, um dia completo.",
    "5000": "Dia todo de uso intenso.",
    "6000": "Mais de um dia sem recarregar.",
  },
  benchmark: {
    "400000": "Básico: apps de mensagem, redes sociais simples.",
    "700000": "Intermediário: multitarefa, alguns jogos leves.",
    "1000000": "Avançado: roda a maioria dos jogos e apps pesados.",
    "1500000":
      "Topo de linha: desempenho máximo para jogos pesados e apps exigentes.",
  },
};

export function Console({ onSubmit }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [showExplosion, setShowExplosion] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [textAreaValue, setTextAreaValue] = useState("");
  const MAX_CHARS = 300;

  const [criterios, setCriterios] = useState<Record<string, string>>({
    ram: "",
    rom: "",
    battery: "",
    benchmark: "",
  });

  const [openSelect, setOpenSelect] = useState<string | null>(null);
  const [hoveredOption, setHoveredOption] = useState<{
    tipo: string;
    value: string;
    rect: DOMRect;
  } | null>(null);

  const isOpen = expanded;

  function handleSelectChange(
    tipo: keyof typeof filterMappings,
    valor: string
  ) {
    setCriterios((prev) => ({ ...prev, [tipo]: valor }));
  }

  async function handleSend(e: React.FormEvent) {
    e.stopPropagation();
    e.preventDefault();

    const criteriosParaApi: CriterioPesquisa[] = Object.entries(criterios)
      .filter(([, valor]) => valor)
      .map(([tipo, valor]) => ({ tipo, descricao: valor }));

    const textoLivre = textAreaValue.trim();

    try {
      let filtrosDoGemini: CriterioPesquisa[] = [];

      if (textoLivre) {
        filtrosDoGemini = await callGeminiToFilters(textoLivre);
      }

      // Junta criterios manuais e gemini
      const todos = [...criteriosParaApi, ...filtrosDoGemini];

      // Deduplica por "tipo"
      const unicos = Object.values(
        todos.reduce<Record<string, CriterioPesquisa>>((acc, item) => {
          if (!acc[item.tipo]) {
            acc[item.tipo] = item; // mantém o primeiro encontrado
          }
          return acc;
        }, {})
      );

      if (unicos.length > 0) {
        onSubmit(unicos);
        return;
      }

      // Nenhum critério fornecido
      alert("Selecione filtros ou descreva o que você busca.");
    } catch (err) {
      console.error("Erro ao processar critérios:", err);
      alert("Erro ao processar critérios. Tente novamente.");
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!formRef.current?.contains(event.target as Node) && !openSelect) {
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openSelect]);

  return (
    <motion.form
      ref={formRef}
      layout
      onSubmit={handleSend}
      className="relative flex items-center gap-2 bg-white rounded-2xl border p-2 shadow-sm cursor-pointer overflow-hidden"
      style={{ minHeight: "56px" }}
      initial={{ width: 260, scaleX: 0.9, opacity: 0.9 }}
      animate={{
        width: isOpen ? "100%" : 260,
        scaleX: 1,
        opacity: 1,
      }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {!isOpen && (
        <div
          className="absolute inset-0 flex items-center justify-center text-gray-500 font-semibold z-10"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(true);
            setShowExplosion(true);
          }}
        >
          Clique aqui para começar
        </div>
      )}

      {/* Gradiente explosivo da animacao de transicao */}
      <AnimatePresence>
        {showExplosion && (
          <motion.div
            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 opacity-30"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.3, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            onAnimationComplete={() => setShowExplosion(false)}
            style={{ transformOrigin: "center" }}
          />
        )}
      </AnimatePresence>

      {/* Conteúdo quando expandido */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="filters"
            className="flex flex-col gap-2 relative z-10 flex-1"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {/* Container superior Textarea com contador */}
            <div className="w-full relative">
              <Textarea
                placeholder="Descreva seu celular ideal..."
                className="resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none h-[40px] py-2 pr-14 break-all whitespace-pre-wrap"
                value={textAreaValue}
                onChange={(e) => setTextAreaValue(e.target.value)}
                maxLength={MAX_CHARS}
              />
              {/* Contador de caracteres */}
              <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                {textAreaValue.length}/{MAX_CHARS}
              </div>
            </div>

            {/* Container inferior Selects e Botao */}
            <div className="flex items-center gap-2 rounded-xl">
              {/* Selects */}
              <div className="flex flex-1 gap-2">
                {(
                  Object.keys(filterMappings) as (keyof typeof filterMappings)[]
                ).map((tipo) => (
                  <div key={tipo} className="relative flex-1 min-w-[100px]">
                    <Select
                      value={criterios[tipo] || ""}
                      onValueChange={(v) => handleSelectChange(tipo, v)}
                      onOpenChange={(isOpen) =>
                        setOpenSelect(isOpen ? tipo : null)
                      }
                    >
                      <SelectTrigger className="w-full px-2">
                        <SelectValue placeholder={placeholderMap[tipo]} />
                      </SelectTrigger>
                      <SelectContent>
                        {filterMappings[tipo].map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            onMouseEnter={(e) => {
                              const rect = (
                                e.currentTarget as HTMLElement
                              ).getBoundingClientRect();
                              setHoveredOption({
                                tipo,
                                value: option.value,
                                rect,
                              });
                            }}
                            onMouseLeave={() => setHoveredOption(null)}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              {/* Botão de envio */}
              <Button
                type="submit"
                size="icon"
                className="rounded-full text-white font-semibold
             bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
             bg-[length:200%_200%] animate-gradient-move
             transition-transform duration-200 hover:scale-105 active:scale-95 "
              >
                <SendHorizonal className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tooltip */}
      <AnimatePresence>
        {hoveredOption && openSelect === hoveredOption.tipo && (
          <motion.div
            key="tooltip"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: "fixed",
              top: hoveredOption.rect.top + hoveredOption.rect.height / 16,
              left: hoveredOption.rect.right + 10,
              transform: "translateY(-50%)",
              width: 240,
              zIndex: 9999,
            }}
            className="p-2 rounded-md bg-gray-200 bg-opacity-80 text-black flex items-start gap-1 shadow-md"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="text-xs">
              {tooltips[hoveredOption.tipo][hoveredOption.value]}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  );
}
