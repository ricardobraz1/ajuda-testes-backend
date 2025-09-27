"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { backApi } from "../../services/api";
import { UserLogin } from "../../types/user";

export default function Login() {
  const router = useRouter();
  const [credentials, setCredentials] = useState<UserLogin>({
    username: "",
    password: "",
  });
  const [error, setError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({ ...credentials, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(false);

    try {
      const res = await backApi.post("/auth/login", credentials);

      if (res.status === 200) {
        console.log("Login bem-sucedido:", res.data);
        router.push("/");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError(true);
        } else {
          console.error("Erro no login:", err.response?.data || err.message);
        }
      } else {
        console.error("Erro desconhecido:", err);
      }
    }
  };

  return (
    <div className="container-fluid">
      <div className="row justify-content-center mt-5">
        <div className="col-12 col-md-6">
          <h2>Autenticação de Usuário</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                id="username"
                className={`form-control ${error ? "is-invalid" : ""}`}
                value={credentials.username}
                onChange={handleChange}
                type="text"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Senha
              </label>
              <input
                id="password"
                className={`form-control ${error ? "is-invalid" : ""}`}
                value={credentials.password}
                onChange={handleChange}
                type="password"
                required
              />
              {error && (
                <div className="invalid-feedback">
                  Username e/ou senha incorreta
                </div>
              )}
            </div>

            <button className="btn btn-primary" type="submit">
              Entrar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
