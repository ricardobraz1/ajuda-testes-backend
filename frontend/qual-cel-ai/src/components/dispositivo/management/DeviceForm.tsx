"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PhoneItem, PhoneSpecs } from "@/types/phones";

interface DeviceFormProps {
  initialData?: PhoneItem;
  onSubmit: (data: Omit<PhoneItem, "id">) => void;
  isSubmitting?: boolean;
}

export function DeviceForm({
  initialData,
  onSubmit,
  isSubmitting,
}: DeviceFormProps) {
  const defaultForm: Omit<PhoneItem, "id"> = {
    title: "",
    imageUrl: "",
    specs: {},
  };

  const [form, setForm] = useState<Omit<PhoneItem, "id">>(
    initialData ?? defaultForm
  );

  useEffect(() => {
    setForm(initialData ?? defaultForm);
  }, [initialData]);

  const handleSpecChange = (key: keyof PhoneSpecs, value: string) => {
    setForm((prev) => ({
      ...prev,
      specs: { ...prev.specs, [key]: value },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label>Título</Label>
        <Input
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          required
        />
      </div>

      <div>
        <Label>Imagem (URL)</Label>
        <Input
          placeholder="https://exemplo.com/imagem.jpg"
          value={form.imageUrl ?? ""}
          onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
        />
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <Label className="font-semibold">Especificações</Label>
          {Object.keys(form.specs).length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhuma especificação adicionada ainda.
            </p>
          )}
          {Object.entries(form.specs).map(([key, value]) => (
            <div key={key} className="grid grid-cols-2 gap-2 items-center">
              <Label className="capitalize">{key}</Label>
              <Input
                value={value ?? ""}
                onChange={(e) =>
                  handleSpecChange(key as keyof PhoneSpecs, e.target.value)
                }
              />
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const key = prompt(
                "Nome da especificação (ex: memória, processador, tela):"
              );
              if (key) handleSpecChange(key as keyof PhoneSpecs, "");
            }}
          >
            + Adicionar especificação
          </Button>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}
