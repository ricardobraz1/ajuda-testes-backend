import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export const canUpdateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params; // id do usuário que se quer alterar
  const sessionUserId = req.session.uid;
  const sessionUserType = req.session.userTypeId;

  if (!sessionUserId) {
    return res
      .status(StatusCodes.FORBIDDEN)
      .json({ error: "Usuário não autenticado" });
  }

  // Se admin, pode atualizar qualquer usuário
  if (sessionUserType === "0") return next();

  // Se usuário comum, só pode atualizar a si mesmo
  if (sessionUserType === "1" && sessionUserId === id) return next();

  return res.status(StatusCodes.FORBIDDEN).json({ error: "Sem permissão" });
};
