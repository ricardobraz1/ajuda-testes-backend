import { Request, Response } from "express";
import * as favoritoService from "./favorito.service";
import {
  AdicionarFavoritoInput,
  RemoverFavoritoParams,
} from "./favorito.types";

interface AuthenticatedRequest extends Request {
  user?: { id: string };
}

export async function addFavorito(
  req: AuthenticatedRequest & Request<unknown, any, AdicionarFavoritoInput>,
  res: Response
) {
  const idUsuario = req.user?.id;
  const { idDispositivo, idHistorico } = req.body;

  if (!idUsuario) {
    return res.status(401).json({ message: "Usuário não autenticado." });
  }

  try {
    const novoFavorito = await favoritoService.adicionarFavorito(
      idUsuario,
      idDispositivo,
      idHistorico
    );
    return res.status(201).json(novoFavorito);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res
        .status(409)
        .json({ message: "Este dispositivo já foi favoritado." });
    }
    console.error(error);
    return res.status(500).json({ message: "Erro ao adicionar favorito." });
  }
}

export async function listarFavoritos(
  req: AuthenticatedRequest,
  res: Response
) {
  const idUsuario = req.user?.id;

  if (!idUsuario) {
    return res.status(401).json({ message: "Usuário não autenticado." });
  }

  try {
    const favoritos = await favoritoService.listarFavoritos(idUsuario);
    return res.status(200).json(favoritos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro ao listar favoritos." });
  }
}

export async function removerFavorito(
  req: AuthenticatedRequest & Request<RemoverFavoritoParams>,
  res: Response
) {
  const idUsuario = req.user?.id;
  const { idDispositivo } = req.params;

  if (!idUsuario) {
    return res.status(401).json({ message: "Usuário não autenticado." });
  }

  try {
    await favoritoService.removerFavorito(idUsuario, idDispositivo);
    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro ao remover favorito." });
  }
}
