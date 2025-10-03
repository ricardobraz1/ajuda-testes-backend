import { PrismaClient, Usuario } from "@prisma/client";
import { CreateUsuarioDTO, UpdateUsuarioDTO } from "./user.types";
import { compare, genSalt, hash } from "bcryptjs";

const prisma = new PrismaClient();

export const getUsuarioByUserName = async (
  username: string
): Promise<Usuario | null> => {
  return await prisma.usuario.findFirst({ where: { username } });
};

export const getUsuarioByEmail = async (
  email: string
): Promise<Usuario | null> => {
  return await prisma.usuario.findFirst({ where: { email } });
};

export const getUsuarioByCelular = async (
  celular: string
): Promise<Usuario | null> => {
  return await prisma.usuario.findFirst({ where: { celular } });
};

export const getUsuarioById = async (
  idUsuario: string
): Promise<Usuario | null> => {
  return await prisma.usuario.findFirst({ where: { idUsuario } });
};

export const getUsuarios = async (): Promise<Usuario[]> => {
  return await prisma.usuario.findMany();
};

export const createUsuario = async (
  user: CreateUsuarioDTO
): Promise<Usuario> => {
  const salt = await genSalt(parseInt(process.env.ROUNDS_BCRYPT!));
  const password = await hash(user.password, salt);
  return await prisma.usuario.create({
    data: { ...user, password, nascimento: new Date(user.nascimento) },
  });
};

export const getUsuario = async (
  idUsuario: string
): Promise<Usuario | null> => {
  return await prisma.usuario.findUnique({ where: { idUsuario } });
};

export const updateUsuario = async (
  idUsuario: string,
  user: UpdateUsuarioDTO
): Promise<Usuario | null> => {
  const dataToUpdate: any = { ...user };

  if (!user.password || user.password.trim() === "") {
    delete dataToUpdate.password; // não altera senha
  } else {
    const salt = await genSalt(parseInt(process.env.ROUNDS_BCRYPT!));
    dataToUpdate.password = await hash(user.password, salt);
  }

  return await prisma.usuario.update({
    where: { idUsuario },
    data: dataToUpdate,
  });
};

export const deleteUsuario = async (idUsuario: string): Promise<boolean> => {
  const exists = await prisma.usuario.findUnique({ where: { idUsuario } });
  if (!exists) return false;
  await prisma.usuario.delete({ where: { idUsuario } });
  return true;
};

export const changePasswordUsuario = async (
  idUsuario: string,
  oldPwd: string,
  newPwd: string
): Promise<boolean> => {
  const user = await prisma.usuario.findFirst({ where: { idUsuario } });
  if (user) {
    const ok = await compare(oldPwd, user.password);
    if (ok) {
      const salt = await genSalt(parseInt(process.env.ROUNDS_BCRYPT!));
      const password = await hash(newPwd, salt);
      await prisma.usuario.update({
        where: { idUsuario },
        data: { password },
      });
      return true;
    }
  }
  return false;
};
