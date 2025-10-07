"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Dispositivos</h2>
        <Button onClick={onCreate}>+ Novo dispositivo</Button>
      </div>

      <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {devices.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground">
            Nenhum dispositivo encontrado.
          </div>
        )}

        {devices.map((d) => (
          <Card
            key={d.id}
            className="flex flex-col overflow-hidden border border-border hover:shadow-md transition-shadow duration-200"
          >
            <div className="relative block w-full aspect-[4/3] bg-muted overflow-hidden">
              <Image
                src={d.imageUrl || "/placeholder.jpg"}
                alt={d.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                className="object-cover object-center transition-transform duration-300 hover:scale-105"
                priority
              />
            </div>

            <CardContent className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-base truncate">{d.title}</h3>
                {Object.keys(d.specs).length > 0 && (
                  <p className="text-sm text-muted-foreground truncate">
                    {Object.entries(d.specs)
                      .slice(0, 2)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(" • ")}
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(d.id)}>
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={loadingId === d.id}
                onClick={() => {
                  setLoadingId(d.id);
                  onDelete(d.id);
                }}
              >
                {loadingId === d.id ? "Removendo..." : "Excluir"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
