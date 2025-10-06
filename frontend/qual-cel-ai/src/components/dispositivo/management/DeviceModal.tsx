"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DeviceForm, DeviceFormData } from "./DeviceForm";

interface DeviceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: DeviceFormData) => void;
  initialData?: DeviceFormData;
  isSubmitting?: boolean;
}

export function DeviceModal({ open, onClose, onSubmit, initialData, isSubmitting }: DeviceModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initialData ? "Editar dispositivo" : "Novo dispositivo"}</DialogTitle>
          <DialogDescription>
            {initialData
              ? "Atualize as informações do dispositivo."
              : "Preencha os dados para adicionar um novo dispositivo."}
          </DialogDescription>
        </DialogHeader>
        <DeviceForm initialData={initialData} onSubmit={onSubmit} isSubmitting={isSubmitting} />
      </DialogContent>
    </Dialog>
  );
}
