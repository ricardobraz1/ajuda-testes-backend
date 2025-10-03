"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { backApi } from "../../services/api";
import { UserLogin } from "../../types/user";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "../../hooks/useAuth";
export default function Login() {
  const router = useRouter();
  const { refreshUser } = useAuth(); // hook para atualizar o estado do usuário

  const [credentials, setCredentials] = useState<UserLogin>({
    username: "",
    password: "",
  });
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({ ...credentials, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(false);
    setLoading(true);

    try {
      const res = await backApi.post("/auth/login", credentials, {
        withCredentials: true, // importante para cookies de sessão
      });

      if (res.status === 200) {
        await refreshUser();
        router.push("/");
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError(true);
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md">
        <h2
          className="mb-6 text-center text-2xl font-bold 
                     bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 
                     bg-clip-text text-transparent"
        >
          Login
        </h2>

        {error && (
          <div className="mb-4 w-full rounded-md bg-red-50 border border-red-300 p-3 text-sm text-red-700">
            Nome de usuário e/ou senha incorreta
          </div>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col">
            <Label htmlFor="username">Nome de usuário</Label>
            <Input
              id="username"
              value={credentials.username}
              onChange={handleChange}
              type="text"
              required
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              value={credentials.password}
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
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          Não tem uma conta?{" "}
          <Link href="/signup" className="text-blue-500 underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}
