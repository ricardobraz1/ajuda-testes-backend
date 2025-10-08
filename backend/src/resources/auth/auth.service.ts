import { PrismaClient, Usuario } from "@prisma/client";
import { LoginDTO } from "./auth.types";
import { compare } from "bcryptjs";

const prisma = new PrismaClient();

export const CheckCredentials = async (
  data: LoginDTO
): Promise<Usuario | null> => {
  const user = await prisma.usuario.findFirst({
    where: { username: data.username },
  });
  if (user) {
    const ok = await compare(data.password, user.password);
    if (ok) return user;
  }
  return null;
};
