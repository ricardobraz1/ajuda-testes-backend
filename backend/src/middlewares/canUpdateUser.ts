import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export const canUpdateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params; // id do usuário que se quer alterar
  const sessionUserId = req.session.uid;
  const sessionUserType = req.session.userTypeId; // "0", "1" ou "2"
  const { tipo } = req.body; // tipo que o usuário quer atualizar

  if (!sessionUserId) {
    return res
      .status(StatusCodes.FORBIDDEN)
      .json({ error: "Usuário não autenticado" });
  }

  // Admin: pode atualizar qualquer usuário e qualquer tipo
  if (sessionUserType === "0") return next();

  // Suporte: pode atualizar qualquer usuário, mas NÃO pode setar tipo "0"
  if (sessionUserType === "2") {
    if (tipo === "0") {
      return res.status(StatusCodes.FORBIDDEN).json({
        error: "Suporte não pode criar/alterar usuário tipo administrador",
      });
    }
    return next();
  }

  // Usuário comum: só pode atualizar a si mesmo e não pode alterar tipo
  if (sessionUserType === "1" && sessionUserId === id) {
    if (tipo && tipo !== "1") {
      return res.status(StatusCodes.FORBIDDEN).json({
        error: "Usuário comum não pode alterar tipo",
      });
    }
    return next();
  }

  // Caso contrário, sem permissão
  return res.status(StatusCodes.FORBIDDEN).json({ error: "Sem permissão" });
};
