"use client";

import { useState, useCallback, useEffect } from "react";
import { Device } from '../types/phones';
import {
  listarDispositivos,
  criarDispositivo,
  atualizarDispositivo,
  excluirDispositivo,
  obterDispositivo,
} from "@/services/phone.service";

interface UseDeviceResult {
  devices: Device[];
  selected?: Device | null;
  loading: boolean;
  error?: string | null;
  refresh: () => Promise<void>;
  select: (device: Device | null) => void;
  create: (data: Omit<Device, "id">) => Promise<void>;
  update: (id: string, data: Omit<Device, "id">) => Promise<void>;
  remove: (id: string) => Promise<void>;
  getById: (id: string) => Promise<void>;
}

/**
 * Hook centralizado para gerenciar o CRUD de dispositivos.
 */
export function useDevice(): UseDeviceResult {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selected, setSelected] = useState<Device | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listarDispositivos();
      setDevices(data);
    } catch (err) {
      console.error("Erro ao listar dispositivos:", err);
      setError("Erro ao carregar dispositivos.");
    } finally {
      setLoading(false);
    }
  }, []);

  const getById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await obterDispositivo(id);
      setSelected(data);
    } catch (err) {
      console.error("Erro ao obter dispositivo:", err);
      setError("Erro ao buscar dispositivo.");
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (data: Omit<Device, "id">) => {
    setLoading(true);
    setError(null);
    try {
      const novo = await criarDispositivo(data);
      setDevices(prev => [...prev, novo]);
    } catch (err) {
      console.error("Erro ao criar dispositivo:", err);
      setError("Erro ao criar dispositivo.");
    } finally {
      setLoading(false);
    }
  }, []);

  const update = useCallback(async (id: string, data: Omit<Device, "id">) => {
    setLoading(true);
    setError(null);
    try {
      const atualizado = await atualizarDispositivo(id, data);
      setDevices(prev =>
        prev.map(d => (d.id === id ? atualizado : d))
      );
      setSelected(atualizado);
    } catch (err) {
      console.error("Erro ao atualizar dispositivo:", err);
      setError("Erro ao atualizar dispositivo.");
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await excluirDispositivo(id);
      setDevices(prev => prev.filter(d => d.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      console.error("Erro ao excluir dispositivo:", err);
      setError("Erro ao excluir dispositivo.");
    } finally {
      setLoading(false);
    }
  }, [selected]);

  const select = useCallback((device: Device | null) => {
    setSelected(device);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    devices,
    selected,
    loading,
    error,
    refresh,
    select,
    create,
    update,
    remove,
    getById,
  };
}
