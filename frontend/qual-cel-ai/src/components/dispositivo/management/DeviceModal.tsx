"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DeviceForm } from "./DeviceForm";
import type { PhoneItem } from "@/types/phones";

interface DeviceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<PhoneItem, "id">) => void;
  initialData?: PhoneItem;
  isSubmitting?: boolean;
}

export function DeviceModal({
  open,
  onClose,
  onSubmit,
  initialData,
  isSubmitting,
}: DeviceModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Editar dispositivo" : "Novo dispositivo"}
          </DialogTitle>
          <DialogDescription>
            {initialData
              ? "Atualize as informações do dispositivo."
              : "Preencha os dados para adicionar um novo dispositivo."}
          </DialogDescription>
        </DialogHeader>

        <div className="p-4">
          <DeviceForm
            initialData={initialData}
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
