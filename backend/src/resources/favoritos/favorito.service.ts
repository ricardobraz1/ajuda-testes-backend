import { prisma } from "../../database/prismaSingleton";

export async function adicionarFavorito(
  idUsuario: string,
  idDispositivo: string,
  idHistorico: string
) {
  return await prisma.favorito.create({
    data: { idUsuario, idDispositivo, idHistorico },
  });
}

export async function listarFavoritos(idUsuario: string) {
  return await prisma.favorito.findMany({
    where: { idUsuario },
    include: { dispositivo: true },
    orderBy: { idFavorito: "desc" },
  });
}

export async function removerFavorito(
  idUsuario: string,
  idDispositivo: string
) {
  return await prisma.favorito.delete({
    where: {
      idUsuario_idDispositivo: { idUsuario, idDispositivo },
    },
  });
}
