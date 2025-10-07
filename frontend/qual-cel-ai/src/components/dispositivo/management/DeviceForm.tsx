"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2 } from "lucide-react";
import type { BackendDispositivo } from "@/types/phones";

type CreateDevicePayload = {
  fabricante: string;
  modelo: string;
  photos: { title: string; src: string }[];
  caracteristicas: { tipo: string; descricao: string }[];
};

interface DeviceFormProps {
  initialData?: BackendDispositivo;
  onSubmit: (payload: CreateDevicePayload) => void | Promise<void>;
  isSubmitting?: boolean;
}

export function DeviceForm({
  initialData,
  onSubmit,
  isSubmitting,
}: DeviceFormProps) {
  const [fabricante, setFabricante] = useState(initialData?.fabricante ?? "");
  const [modelo, setModelo] = useState(initialData?.modelo ?? "");
  const [photos, setPhotos] = useState<{ title: string; src: string }[]>(
    initialData?.photos?.length
      ? initialData.photos.map((p) => ({ title: p.titulo, src: p.src }))
      : [{ title: "", src: "" }]
  );
  const [caracteristicas, setCaracteristicas] = useState<
    { tipo: string; descricao: string }[]
  >(
    initialData?.caracteristicas?.length
      ? initialData.caracteristicas.map((c) => ({
          tipo: c.caracteristica.tipo,
          descricao: c.caracteristica.descricao,
        }))
      : [{ tipo: "", descricao: "" }]
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!initialData) return;
    setFabricante(initialData.fabricante);
    setModelo(initialData.modelo);
  }, [initialData]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (fabricante.trim().length < 2)
      e.fabricante = "Fabricante deve ter pelo menos 2 caracteres.";
    if (!modelo.trim()) e.modelo = "Modelo é obrigatório.";

    photos.forEach((p, i) => {
      if (!p.title.trim()) e[`photo_title_${i}`] = "Título obrigatório.";
      try {
        new URL(p.src);
      } catch {
        e[`photo_src_${i}`] = "URL inválida.";
      }
    });

    caracteristicas.forEach((c, i) => {
      if (!c.tipo.trim()) e[`car_tipo_${i}`] = "Tipo obrigatório.";
      if (!c.descricao.trim())
        e[`car_desc_${i}`] = "Descrição obrigatória.";
    });

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      fabricante: fabricante.trim(),
      modelo: modelo.trim(),
      photos: photos.map((p) => ({
        title: p.title.trim(),
        src: p.src.trim(),
      })),
      caracteristicas: caracteristicas.map((c) => ({
        tipo: c.tipo.trim(),
        descricao: c.descricao.trim(),
      })),
    });
  };

  const addPhoto = () => setPhotos([...photos, { title: "", src: "" }]);
  const removePhoto = (index: number) =>
    setPhotos(photos.filter((_, i) => i !== index));

  const addCaracteristica = () =>
    setCaracteristicas([...caracteristicas, { tipo: "", descricao: "" }]);
  const removeCaracteristica = (index: number) =>
    setCaracteristicas(caracteristicas.filter((_, i) => i !== index));

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 mt-2 pb-2 text-sm leading-relaxed"
    >
      {/* Campo: Fabricante / Modelo */}
      <Card>
        <CardHeader>
          <CardTitle>Informações básicas</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div>
            <Label>Fabricante</Label>
            <Input
              value={fabricante}
              onChange={(e) => setFabricante(e.target.value)}
            />
            {errors.fabricante && (
              <p className="text-destructive text-xs mt-1">{errors.fabricante}</p>
            )}
          </div>

          <div>
            <Label>Modelo</Label>
            <Input
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
            />
            {errors.modelo && (
              <p className="text-destructive text-xs mt-1">{errors.modelo}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Campo: Fotos */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Fotos</CardTitle>
          <Button type="button" size="sm" onClick={addPhoto} variant="secondary">
            <PlusCircle className="w-4 h-4 mr-1" /> Adicionar foto
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {photos.map((p, i) => (
            <div
              key={i}
              className="grid md:grid-cols-3 gap-4 p-4 border rounded-md"
            >
              <div className="md:col-span-2 space-y-3">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={p.title}
                    onChange={(e) =>
                      setPhotos((prev) => {
                        const next = [...prev];
                        next[i].title = e.target.value;
                        return next;
                      })
                    }
                  />
                  {errors[`photo_title_${i}`] && (
                    <p className="text-destructive text-xs mt-1">
                      {errors[`photo_title_${i}`]}
                    </p>
                  )}
                </div>

                <div>
                  <Label>URL</Label>
                  <Input
                    value={p.src}
                    onChange={(e) =>
                      setPhotos((prev) => {
                        const next = [...prev];
                        next[i].src = e.target.value;
                        return next;
                      })
                    }
                  />
                  {errors[`photo_src_${i}`] && (
                    <p className="text-destructive text-xs mt-1">
                      {errors[`photo_src_${i}`]}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="w-full aspect-video bg-muted rounded overflow-hidden relative">
                  {p.src && /^https?:\/\//.test(p.src) ? (
                    <Image
                      src={p.src}
                      alt={p.title || "preview"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
                      Preview indisponível
                    </div>
                  )}
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removePhoto(i)}
                >
                  <Trash2 className="w-4 h-4 mr-1" /> Remover
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Campo: Características */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Características</CardTitle>
          <Button
            type="button"
            size="sm"
            onClick={addCaracteristica}
            variant="secondary"
          >
            <PlusCircle className="w-4 h-4 mr-1" /> Adicionar
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {caracteristicas.map((c, i) => (
            <div
              key={i}
              className="grid md:grid-cols-2 gap-4 p-4 border rounded-md relative"
            >
              <div>
                <Label>Tipo</Label>
                <Input
                  value={c.tipo}
                  onChange={(e) =>
                    setCaracteristicas((prev) => {
                      const next = [...prev];
                      next[i].tipo = e.target.value;
                      return next;
                    })
                  }
                />
                {errors[`car_tipo_${i}`] && (
                  <p className="text-destructive text-xs mt-1">
                    {errors[`car_tipo_${i}`]}
                  </p>
                )}
              </div>

              <div>
                <Label>Descrição</Label>
                <Input
                  value={c.descricao}
                  onChange={(e) =>
                    setCaracteristicas((prev) => {
                      const next = [...prev];
                      next[i].descricao = e.target.value;
                      return next;
                    })
                  }
                />
                {errors[`car_desc_${i}`] && (
                  <p className="text-destructive text-xs mt-1">
                    {errors[`car_desc_${i}`]}
                  </p>
                )}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeCaracteristica(i)}
                className="absolute top-2 right-2 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar dispositivo"}
        </Button>
      </div>
    </form>
  );
}
