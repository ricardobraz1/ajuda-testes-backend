"use client";

import { useState } from "react";
import { useDevice } from "@/hooks/useDevice";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeviceList } from "../../components/dispositivo/management/DeviceList";
import { DeleteConfirmModal } from "../../components/dispositivo/management/DeleteConfirmModal";
import { DeviceFormData } from "../../components/dispositivo/management/DeviceForm";
import { DeviceModal } from "../../components/dispositivo/management/DeviceModal";

export default function DevicesPage() {
  const { devices, selected, loading, error, create, update, remove, select } = useDevice();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = () => {
    select(null);
    setModalOpen(true);
  };

  // Ao clicar em editar, pegamos o device completo pelo ID
  const handleEdit = (id: string) => {
    const device = devices.find((d) => d.id === id);
    if (!device) return;
    select(device);
    setModalOpen(true);
  };

  // Mesmo raciocínio para exclusão
  const handleDeleteRequest = (id: string) => {
    const device = devices.find((d) => d.id === id);
    if (!device) return;
    select(device);
    setDeleteModalOpen(true);
  };

  const handleSubmit = async (data: DeviceFormData) => {
    setIsSubmitting(true);
    try {
      if (selected && selected.id) {
        await update(selected.id, data);
        toast.success("Dispositivo atualizado com sucesso!");
      } else {
        await create(data);
        toast.success("Dispositivo criado com sucesso!");
      }
      setModalOpen(false);
      select(null);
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
      setDeleteModalOpen(false);
      select(null);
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
        <Button onClick={() => location.reload()}>Recarregar</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 space-y-8">
      <DeviceList
        devices={devices.map((d) => ({
          id: d.id ?? "",
          fabricante: d.fabricante,
          modelo: d.modelo,
          photosCount: d.photos.length,
          caracteristicasCount: d.caracteristicas.length,
        }))}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        onCreate={handleCreate}
      />

      <DeviceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={selected || undefined}
        isSubmitting={isSubmitting}
      />

      <DeleteConfirmModal
        open={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isLoading={isSubmitting}
      />
    </div>
  );
}
