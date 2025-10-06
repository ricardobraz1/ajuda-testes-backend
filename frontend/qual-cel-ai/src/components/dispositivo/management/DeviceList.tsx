"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";

export interface DeviceListItem {
  id: string;
  fabricante: string;
  modelo: string;
  photosCount: number;
  caracteristicasCount: number;
}

interface DeviceListProps {
  devices: DeviceListItem[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export function DeviceList({ devices, onEdit, onDelete, onCreate }: DeviceListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Dispositivos</h2>
        <Button onClick={onCreate}>+ Novo dispositivo</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fabricante</TableHead>
            <TableHead>Modelo</TableHead>
            <TableHead>Fotos</TableHead>
            <TableHead>Características</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Nenhum dispositivo encontrado.
              </TableCell>
            </TableRow>
          )}
          {devices.map((d) => (
            <TableRow key={d.id}>
              <TableCell>{d.fabricante}</TableCell>
              <TableCell>{d.modelo}</TableCell>
              <TableCell>{d.photosCount}</TableCell>
              <TableCell>{d.caracteristicasCount}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(d.id)}>Editar</DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setLoadingId(d.id);
                        onDelete(d.id);
                      }}
                    >
                      {loadingId === d.id ? "Removendo..." : "Excluir"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
