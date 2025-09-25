import { Usuario } from "@prisma/client";

export type CreateUsuarioDTO = Pick<
  Usuario,
  "username" | "nome" | "nascimento" | "email" | "celular"
>;

export type UpdateUsuarioDTO = Pick<
  Usuario,
  "username" | "nome" | "nascimento" | "email" | "celular"
>;
