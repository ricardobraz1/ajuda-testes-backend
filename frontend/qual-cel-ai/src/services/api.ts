import axios from "axios";

export const backApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // importante para cookies de sessão
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para tratar erros globalmente
backApi.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      if (status !== 401 && status !== 403) {
        const msg =
          error.response?.data?.message ||
          error.message ||
          "Erro desconhecido na API";
        console.error("Erro na API:", msg);
      }
      return Promise.reject(error);
    }
    console.error("Erro desconhecido:", error);
    return Promise.reject(error);
  }
);
