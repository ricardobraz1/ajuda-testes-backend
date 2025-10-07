"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  MoreHorizontal,
  Trash2,
  Pencil,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { PhoneItem } from "@/types/phones";

interface DeviceListProps {
  devices: PhoneItem[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export function DeviceList({
  devices,
  onEdit,
  onDelete,
  onCreate,
}: DeviceListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Dispositivos
          </h2>
          <p className="text-sm text-muted-foreground">
            Gerencie os dispositivos cadastrados.
          </p>
        </div>
        <Button onClick={onCreate} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Novo dispositivo
        </Button>
      </div>

      <Separator />

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {devices.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center text-center py-16 border rounded-lg bg-muted/20">
            <p className="text-muted-foreground mb-2">
              Nenhum dispositivo encontrado.
            </p>
            <Button variant="secondary" onClick={onCreate}>
              <Plus className="w-4 h-4 mr-2" />
              Adicionar novo
            </Button>
          </div>
        )}

        {devices.map((d) => (
          <Card
            key={d.id}
            className="group relative flex flex-col overflow-hidden border border-border/70 bg-card hover:border-border hover:shadow-md transition-all duration-200"
          >
            {/* Imagem */}
            <div className="relative w-full aspect-[4/3] bg-muted/40 flex items-center justify-center overflow-hidden">
              <Image
                src={d.imageUrl || "/placeholder.jpg"}
                alt={d.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                priority
              />
            </div>

            {/* Conteúdo */}
            <CardHeader className="pb-1 px-4 pt-3">
              <h3 className="font-semibold text-base line-clamp-1 text-foreground">
                {d.title}
              </h3>
            </CardHeader>

            <CardContent className="flex-1 px-4 pb-3 text-sm text-muted-foreground">
              {d.specs && Object.keys(d.specs).length > 0 ? (
                <ul className="space-y-1.5">
                  {Object.entries(d.specs)
                    .slice(0, 3)
                    .map(([key, value]) => (
                      <li
                        key={key}
                        className="flex justify-between items-center text-sm"
                      >
                        <span className="capitalize text-muted-foreground">
                          {key.replace(/_/g, " ")}
                        </span>
                        <span className="font-medium text-foreground">
                          {value}
                        </span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="italic text-muted-foreground">
                  Sem especificações
                </p>
              )}
            </CardContent>

            {/* Ações */}
            <CardFooter className="flex items-center justify-between border-t bg-muted/30 px-4 py-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(d.id)}
                className="flex items-center gap-1 text-xs"
              >
                <Pencil className="w-4 h-4" />
                Editar
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-destructive flex items-center gap-2 cursor-pointer"
                    onClick={() => {
                      setLoadingId(d.id);
                      onDelete(d.id);
                      setTimeout(() => setLoadingId(null), 800);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                    {loadingId === d.id
                      ? "Removendo..."
                      : "Excluir dispositivo"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
