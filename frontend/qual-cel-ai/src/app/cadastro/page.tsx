"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { formatCelular, unmaskCelular } from "@/utils/masks";
import { backApi } from "@/services/api";
import { UserCadastro } from "@/types/user";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export default function Cadastro() {
  const router = useRouter();

  const [formData, setFormData] = useState<UserCadastro>({
    nome: "",
    nascimento: "",
    username: "",
    email: "",
    celular: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: id === "celular" ? value : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = { ...formData, celular: unmaskCelular(formData.celular) };

    try {
      const res = await backApi.post("/auth/signup", payload);
      if (res.status === 201) {
        router.push("/login");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError("Erro ao cadastrar. Verifique os dados.");
      } else {
        setError("Erro inesperado no cadastro.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md">
        <h2
          className="mb-6 text-center text-2xl font-bold
                     bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
                     bg-clip-text text-transparent"
        >
          Cadastro
        </h2>

        {error && (
          <Alert variant="destructive" className="mb-4">
            {error}
          </Alert>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              value={formData.nome}
              onChange={handleChange}
              type="text"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="nascimento">Data de Nascimento</Label>
            <Input
              id="nascimento"
              value={formData.nascimento}
              onChange={handleChange}
              type="date"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={handleChange}
              type="text"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              value={formData.email}
              onChange={handleChange}
              type="email"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="celular">Celular</Label>
            <Input
              id="celular"
              value={formatCelular(formData.celular)}
              onChange={handleChange}
              type="tel"
              placeholder="(99) 99999-9999"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              value={formData.password}
              onChange={handleChange}
              type="password"
              required
            />
          </div>

          <Button
            type="submit"
            className="mt-2 relative overflow-hidden rounded-lg text-white font-semibold
                       bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
                       bg-[length:200%_200%] animate-gradient-move
                       transition-transform duration-200 hover:scale-105 active:scale-95"
            disabled={loading}
          >
            {loading ? "Cadastrando..." : "Confirmar cadastro"}
          </Button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          Já possui cadastro?{" "}
          <Link href="/login" className="text-blue-500 underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
