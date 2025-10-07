"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DeviceForm } from "./DeviceForm";
import type { BackendDispositivo } from "@/types/phones";

interface DeviceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    fabricante: string;
    modelo: string;
    photos: { title: string; src: string }[];
    caracteristicas: { tipo: string; descricao: string }[];
  }) => void | Promise<void>;
  initialData?: BackendDispositivo;
  isSubmitting?: boolean;
}

export function DeviceModal({
  open,
  onClose,
  onSubmit,
  initialData,
  isSubmitting,
}: DeviceModalProps) {
  const isEdit = !!initialData;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto px-6 py-6">
        <DialogHeader className="pb-2">
          <DialogTitle>
            {isEdit ? "Editar dispositivo" : "Novo dispositivo"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Atualize as informações do dispositivo e clique em Salvar."
              : "Preencha os dados abaixo para cadastrar um novo dispositivo."}
          </DialogDescription>
        </DialogHeader>

        <DeviceForm
          initialData={initialData}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
}
