"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { backApi } from "../../../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCelular, unmaskCelular } from "@/utils/masks";
import { useAuth } from "@/hooks/useAuth";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function AddUserPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [nome, setNome] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [celular, setCelular] = useState("");
  const [password, setPassword] = useState("");
  const [tipo, setTipo] = useState<"0" | "1" | "2">("1");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useProtectedRoute(["0", "2"]); // apenas admin e suporte podem acessar

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setGeneralError(null);
    setSuccessMessage(null);

    const payload = {
      nome,
      nascimento,
      username,
      email,
      celular: unmaskCelular(celular),
      password,
      tipo,
    };

    try {
      const res = await backApi.post("/users/", payload);

      if (res.status === 201) {
        setSuccessMessage("Usuário cadastrado com sucesso! ✅");
        setTimeout(() => setSuccessMessage(null), 4000);

        // Reset form
        setNome("");
        setNascimento("");
        setUsername("");
        setEmail("");
        setCelular("");
        setPassword("");
        setTipo("1");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const data = err.response?.data;

      if (typeof data === "string") {
        setGeneralError(data);
      } else if (data?.fieldErrors) {
        setErrors(data.fieldErrors);
      } else if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        setGeneralError("Erro ao cadastrar usuário. Verifique os dados.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Enquanto o auth está carregando, podemos mostrar "loading"
  if (authLoading) {
    return <div className="text-center py-6">Carregando...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <h1
        className="text-3xl font-bold mb-8 text-center
                   bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
                   bg-clip-text text-transparent"
      >
        Cadastro de Usuário
      </h1>

      {generalError && (
        <div className="mb-4 w-full rounded-md bg-red-50 border border-red-300 p-3 text-sm text-red-700">
          {generalError}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 w-full rounded-md bg-green-50 border border-green-300 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      <form
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        onSubmit={handleSubmit}
      >
        {/* Campos de input */}
        <div className="flex flex-col">
          <Label htmlFor="nome" className="mb-2">
            Nome
          </Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          {errors.nome && (
            <span className="text-sm text-red-500">{errors.nome}</span>
          )}
        </div>

        <div className="flex flex-col">
          <Label htmlFor="nascimento" className="mb-2">
            Data de Nascimento
          </Label>
          <Input
            id="nascimento"
            type="date"
            value={nascimento}
            onChange={(e) => setNascimento(e.target.value)}
            required
          />
          {errors.nascimento && (
            <span className="text-sm text-red-500">{errors.nascimento}</span>
          )}
        </div>

        <div className="flex flex-col">
          <Label htmlFor="username" className="mb-2">
            Username
          </Label>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          {errors.username && (
            <span className="text-sm text-red-500">{errors.username}</span>
          )}
        </div>

        <div className="flex flex-col">
          <Label htmlFor="email" className="mb-2">
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {errors.email && (
            <span className="text-sm text-red-500">{errors.email}</span>
          )}
        </div>

        <div className="flex flex-col">
          <Label htmlFor="celular" className="mb-2">
            Celular
          </Label>
          <Input
            id="celular"
            type="tel"
            value={formatCelular(celular)}
            onChange={(e) => setCelular(e.target.value)}
            placeholder="(99) 99999-9999"
            required
          />
          {errors.celular && (
            <span className="text-sm text-red-500">{errors.celular}</span>
          )}
        </div>

        <div className="flex flex-col">
          <Label htmlFor="password" className="mb-2">
            Senha
          </Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {errors.password && (
            <span className="text-sm text-red-500">{errors.password}</span>
          )}
        </div>

        {/* Tipo do usuário */}
        <div className="flex flex-col mb-4">
          <Label className="mb-2">Tipo</Label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="tipo"
                value="1"
                checked={tipo === "1"}
                onChange={() => setTipo("1")}
                className="accent-blue-500"
              />
              Usuário
            </label>

            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="tipo"
                value="2"
                checked={tipo === "2"}
                onChange={() => setTipo("2")}
                className="accent-blue-500"
              />
              Suporte
            </label>

            {/* Só mostra se o usuário logado for admin */}
            {user?.tipo === "0" && (
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="tipo"
                  value="0"
                  checked={tipo === "0"}
                  onChange={() => setTipo("0")}
                  className="accent-blue-500"
                />
                Administrador
              </label>
            )}
          </div>
        </div>

        {/* Botões */}
        <div className="md:col-span-2 flex justify-center gap-4 mt-4">
          <Button
            type="submit"
            className="text-white font-semibold bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
                       hover:scale-105 active:scale-95 transition-transform duration-200"
            disabled={loading}
          >
            {loading ? "Cadastrando..." : "Confirmar cadastro"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/users")}
            className="text-gray-700 font-semibold border-gray-300 hover:bg-gray-100
               transition-colors duration-200"
          >
            Voltar
          </Button>
        </div>
      </form>
    </div>
  );
}
