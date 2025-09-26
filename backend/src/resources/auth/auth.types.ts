import { Usuario } from "@prisma/client";

export type SignUpDTO = Pick<
  Usuario,
  "username" | "nome" | "nascimento" | "email" | "celular" | "password"
>;
export type LoginDTO = Pick<Usuario, "username" | "password">;
