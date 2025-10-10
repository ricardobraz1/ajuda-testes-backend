import { Prisma, PrismaClient, Usuario } from "@prisma/client";
import { getFavoritosRanking } from "../favoritos/favorito.service";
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

  // garante que password nunca seja atualizado
  delete dataToUpdate.password;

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

export const getUsuariosMetrics = async () => {
  const [totalUsuarios, totalDispositivos, totalAdmins, totalSuporte] =
    await prisma.$transaction([
      prisma.usuario.count(),
      prisma.dispositivo.count(),
      prisma.usuario.count({
        where: { tipo: "0" },
      }),
      prisma.usuario.count({
        where: { tipo: "2" },
      }),
    ]);

  let timeline: { month: string; total: number }[] = [];

  try {
    const usuariosCriados = await prisma.usuario.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    const monthlyMap = new Map<string, number>();

    usuariosCriados.forEach(({ createdAt }) => {
      if (!createdAt) return;
      const monthKey = createdAt.toISOString().slice(0, 7); // YYYY-MM
      monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + 1);
    });

    const sortedMonths = Array.from(monthlyMap.entries()).sort((a, b) =>
      a[0].localeCompare(b[0])
    );

    let cumulative = 0;
    timeline = sortedMonths.map(([month, count]) => {
      cumulative += count;
      return { month, total: cumulative };
    });
  } catch (error) {
    if (
      !(
        error instanceof Prisma.PrismaClientValidationError ||
        error instanceof Prisma.PrismaClientKnownRequestError
      )
    ) {
      throw error;
    }
    timeline = [];
  }

  const [topFavorites, bottomFavorites] = await Promise.all([
    getFavoritosRanking(10, "desc"),
    getFavoritosRanking(10, "asc"),
  ]);

  return {
    totals: {
      usuarios: totalUsuarios,
      dispositivos: totalDispositivos,
      admins: totalAdmins,
      suporte: totalSuporte,
    },
    timeline,
    favorites: {
      top: topFavorites,
      bottom: bottomFavorites,
    },
  };
};
