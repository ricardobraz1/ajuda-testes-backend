import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { getHistoricoPaginado } from "./historico.service";
import { GetHistoricoResponse } from "./historico.types";

const getHistorico = async (req: Request, res: Response) => {
  try {
    const idUsuario = req.session.uid;

    if (!idUsuario) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Usuário não autenticado." });
    }

    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const resultadoPaginado: GetHistoricoResponse = await getHistoricoPaginado(
      idUsuario,
      { page, pageSize }
    );

    res.status(StatusCodes.OK).json(resultadoPaginado);
  } catch (error) {
    console.error("Erro ao buscar histórico:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Ocorreu um erro inesperado ao buscar o histórico.",
    });
  }
};

export default { getHistorico };
