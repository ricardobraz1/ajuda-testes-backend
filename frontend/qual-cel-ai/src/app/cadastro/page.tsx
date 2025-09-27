"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { formatCelular } from "@/utils/masks";
import { backApi } from "@/services/api";
import { UserCadastro } from "@/types/user";
import { unmaskCelular } from "../../utils/masks";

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

  //   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //     const { id, value } = e.target;

  //     setFormData((prev) => ({
  //       ...prev,
  //       [id]: id === "celular" ? formatCelular(value) : value,
  //     }));
  //   };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;

    setFormData((prev) => {
      if (id === "celular") {
        return {
          ...prev,
          celular: value, // mantém a digitação do usuário (com máscara na tela)
        };
      }
      return { ...prev, [id]: value };
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const payload = {
      ...formData,
      celular: unmaskCelular(formData.celular), // remove a máscara antes de enviar
    };

    try {
      const res = await backApi.post("/auth/signup", payload);

      if (res.status === 201) {
        console.log("Usuário cadastrado:", res.data);
        router.push("/login");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        console.error("Erro no cadastro:", err.response?.data || err.message);
        setError("Erro ao cadastrar. Verifique os dados.");
      } else {
        console.error("Erro desconhecido:", err);
        setError("Erro inesperado no cadastro.");
      }
    }
  };

  return (
    <main>
      <div className="container-fluid d-flex min-vh-100">
        <div className="row min-vw-100">
          <div className="col-12 col-md-4 bg-light d-flex justify-content-center align-items-center">
            <h2>Bem vindo(a) ao Moto Match!</h2>
          </div>

          <div className="col-12 col-md-8 d-flex justify-content-center align-items-center">
            <form onSubmit={handleSubmit} className="w-75">
              <div className="mb-3">
                <label htmlFor="nome" className="form-label">
                  Nome
                </label>
                <input
                  id="nome"
                  type="text"
                  className="form-control form-control-lg"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="nascimento" className="form-label">
                  Data de Nascimento
                </label>
                <input
                  id="nascimento"
                  type="date"
                  className="form-control form-control-lg"
                  value={formData.nascimento}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="username" className="form-label">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  className="form-control form-control-lg"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control form-control-lg"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="celular" className="form-label">
                  Celular
                </label>
                <input
                  id="celular"
                  type="tel"
                  className="form-control form-control-lg"
                  value={formatCelular(formData.celular)} //mostra mascarado
                  onChange={handleChange}
                  placeholder="(99) 99999-9999"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Senha
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control form-control-lg"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <div className="d-grid col-12">
                <button type="submit" className="btn btn-success">
                  Confirmar cadastro
                </button>
              </div>

              <div className="text-center mt-3">
                <Link href="/login" className="btn btn-link">
                  Já possuo cadastro
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
