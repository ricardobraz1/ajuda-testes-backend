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
  const {
    dispositivos,
    loading,
    error,
    create,
    update,
    remove,
    getById,
    refreshLista,
  } = useDevice();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selected, setSelected] = useState<PhoneItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (id: string) => {
    const device = getById(id);
    if (device) {
      setSelected(device);
      setModalOpen(true);
    } else {
      toast.error("Dispositivo não encontrado para edição.");
    }
  };

  const handleDeleteRequest = (id: string) => {
    const device = getById(id);
    if (device) {
      setSelected(device);
      setDeleteModalOpen(true);
    } else {
      toast.error("Dispositivo não encontrado para exclusão.");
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
      setModalOpen(false);
      setSelected(null);
      await refreshLista();
    } catch (err) {
      console.error(err);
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
    } catch (err) {
      console.error(err);
      toast.error("Erro ao excluir dispositivo.");
    } finally {
      setIsSubmitting(false);
      setDeleteModalOpen(false);
      setSelected(null);
      await refreshLista();
    }
  };

  if (loading && (!dispositivos || dispositivos.length === 0)) {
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
        <Button onClick={refreshLista}>Recarregar</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-10 lg:px-16 py-10 space-y-8">
      <DeviceList
        devices={dispositivos}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        onCreate={handleCreate}
      />

      <DeviceModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelected(null);
        }}
        onSubmit={handleSubmit}
        initialData={selected ?? undefined}
        isSubmitting={isSubmitting}
      />

      <DeleteConfirmModal
        open={deleteModalOpen}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelected(null);
        }}
        onConfirm={handleConfirmDelete}
        isLoading={isSubmitting}
      />
    </div>
  );
}
