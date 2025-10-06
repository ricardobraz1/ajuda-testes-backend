"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Photo {
  title: string;
  src: string;
}

interface Caracteristica {
  tipo: string;
  descricao: string;
}

export interface DeviceFormData {
  fabricante: string;
  modelo: string;
  photos: Photo[];
  caracteristicas: Caracteristica[];
}

interface DeviceFormProps {
  initialData?: DeviceFormData;
  onSubmit: (data: DeviceFormData) => void;
  isSubmitting?: boolean;
}

export function DeviceForm({
  initialData,
  onSubmit,
  isSubmitting,
}: DeviceFormProps) {
  const [form, setForm] = useState<DeviceFormData>(
    initialData ?? {
      fabricante: "",
      modelo: "",
      photos: [{ title: "", src: "" }],
      caracteristicas: [{ tipo: "", descricao: "" }],
    }
  );

  // Atualiza campo simples
  const handleChange = <K extends keyof Omit<DeviceFormData, "photos" | "caracteristicas">>(
    field: K,
    value: DeviceFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Função utilitária: garante que o campo é um array
  function updateArrayItem<K extends "photos" | "caracteristicas", T>(
    field: K,
    index: number,
    key: keyof T,
    value: string
  ) {
    setForm((prev) => {
      const arr = [...(prev[field] as unknown as T[])];
      const item = { ...arr[index], [key]: value } as T;
      arr[index] = item;
      return { ...prev, [field]: arr as DeviceFormData[K] };
    });
  }

  function addArrayItem<K extends "photos" | "caracteristicas", T>(
    field: K,
    newItem: T
  ) {
    setForm((prev) => {
      const arr = [...(prev[field] as unknown as T[]), newItem];
      return { ...prev, [field]: arr as DeviceFormData[K] };
    });
  }

  function removeArrayItem<K extends "photos" | "caracteristicas">(
    field: K,
    index: number
  ) {
    setForm((prev) => {
      const arr = [...(prev[field] as unknown as unknown[])];
      arr.splice(index, 1);
      return { ...prev, [field]: arr as DeviceFormData[K] };
    });
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Fabricante */}
      <div>
        <Label>Fabricante</Label>
        <Input
          value={form.fabricante}
          onChange={(e) => handleChange("fabricante", e.target.value)}
          required
        />
      </div>

      {/* Modelo */}
      <div>
        <Label>Modelo</Label>
        <Input
          value={form.modelo}
          onChange={(e) => handleChange("modelo", e.target.value)}
          required
        />
      </div>

      {/* Fotos */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <Label className="font-semibold">Fotos</Label>
          {form.photos.map((photo, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Título"
                value={photo.title}
                onChange={(e) =>
                  updateArrayItem<"photos", Photo>(
                    "photos",
                    idx,
                    "title",
                    e.target.value
                  )
                }
                required
              />
              <Input
                placeholder="URL da imagem"
                value={photo.src}
                onChange={(e) =>
                  updateArrayItem<"photos", Photo>(
                    "photos",
                    idx,
                    "src",
                    e.target.value
                  )
                }
                required
              />
              {form.photos.length > 1 && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeArrayItem("photos", idx)}
                >
                  Remover
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              addArrayItem<"photos", Photo>("photos", { title: "", src: "" })
            }
          >
            + Adicionar foto
          </Button>
        </CardContent>
      </Card>

      {/* Características */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <Label className="font-semibold">Características</Label>
          {form.caracteristicas.map((car, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Tipo"
                value={car.tipo}
                onChange={(e) =>
                  updateArrayItem<"caracteristicas", Caracteristica>(
                    "caracteristicas",
                    idx,
                    "tipo",
                    e.target.value
                  )
                }
                required
              />
              <Input
                placeholder="Descrição"
                value={car.descricao}
                onChange={(e) =>
                  updateArrayItem<"caracteristicas", Caracteristica>(
                    "caracteristicas",
                    idx,
                    "descricao",
                    e.target.value
                  )
                }
                required
              />
              {form.caracteristicas.length > 1 && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeArrayItem("caracteristicas", idx)}
                >
                  Remover
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              addArrayItem<"caracteristicas", Caracteristica>(
                "caracteristicas",
                { tipo: "", descricao: "" }
              )
            }
          >
            + Adicionar característica
          </Button>
        </CardContent>
      </Card>

      {/* Botão Submit */}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
