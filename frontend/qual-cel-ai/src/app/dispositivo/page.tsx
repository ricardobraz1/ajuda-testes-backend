"use client";

import { useState } from "react";
import { useDevice } from "@/hooks/useDevice";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeviceList } from "@/components/dispositivo/management/DeviceList";
import { DeleteConfirmModal } from "@/components/dispositivo/management/DeleteConfirmModal";
import { DeviceModal } from "@/components/dispositivo/management/DeviceModal";
import type { PhoneItem } from "@/types/phones";

export default function DevicesPage() {
  const { devices, loading, error, create, update, remove, getById, refresh } =
    useDevice();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selected, setSelected] = useState<PhoneItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeModals = () => {
    setModalOpen(false);
    setDeleteModalOpen(false);
    setSelected(null);
  };

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (id: string) => {
    const device = getById(id);
    if (device) {
      setSelected(device);
      setModalOpen(true);
    }
  };

  const handleDeleteRequest = (id: string) => {
    const device = getById(id);
    if (device) {
      setSelected(device);
      setDeleteModalOpen(true);
    }
  };

  const handleSubmit = async (data: Omit<PhoneItem, "id">) => {
    setIsSubmitting(true);
    try {
      if (selected?.id) {
        await update(selected.id, data);
        toast.success("Dispositivo atualizado com sucesso!");
      } else {
        await create(data);
        toast.success("Dispositivo criado com sucesso!");
      }
      closeModals();
      await refresh();
    } catch {
      toast.error("Erro ao salvar dispositivo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selected?.id) return;
    setIsSubmitting(true);
    try {
      await remove(selected.id);
      toast.success("Dispositivo excluído com sucesso!");
    } catch {
      toast.error("Erro ao excluir dispositivo.");
    } finally {
      setIsSubmitting(false);
      closeModals();
      await refresh();
    }
  };

  if (loading && devices.length === 0) {
    return (
      <div className="flex items-center justify-center h-[80vh] text-muted-foreground">
        Carregando dispositivos...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={refresh}>Recarregar</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-10 lg:px-16 py-10 space-y-8">
      <DeviceList
        devices={devices}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        onCreate={handleCreate}
      />

      <DeviceModal
        open={modalOpen}
        onClose={closeModals}
        onSubmit={handleSubmit}
        initialData={selected ?? undefined}
        isSubmitting={isSubmitting}
      />

      <DeleteConfirmModal
        open={deleteModalOpen}
        onCancel={closeModals}
        onConfirm={handleConfirmDelete}
        isLoading={isSubmitting}
      />
    </div>
  );
}
