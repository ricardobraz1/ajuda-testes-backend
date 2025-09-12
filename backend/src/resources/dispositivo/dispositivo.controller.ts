import { Request, Response } from "express";
import { CreateDispositivoDTO } from "./dispositivo.types";
import {createDispositivo, getAllDispositivos, deleteDispositivo, getDispositivoById,updateDispositivo,} from "./dispositivo.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import createDispositivoError from "./dispositivo.errors";

/** 
 * Lista todos os dispositivos cadastrados.
 * GET /dispositivos
 */

const index = async (req: Request, res: Response) => {
    try {
        const dispositivos = await getAllDispositivos();
        res.status(StatusCodes.OK).json(dispositivos);
    } catch (error) {
        console.error(error);
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};


/** 
 * Cria um novo dispositivo.
 * POST /dispositivos
 * Espera no body: { fabricante, modelo, caracteristicas }
 */

const create = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Adiciona um novo dispositivo na base com características.'
  */
  const newDispositivo: CreateDispositivoDTO = {
    fabricante: req.body.fabricante,
    modelo: req.body.modelo,
    caracteristicas: req.body.caracteristicas, // lista de objetos { tipo, descricao }

  };

  try {
    const dispositivo = await createDispositivo(newDispositivo);
    res.status(StatusCodes.CREATED).json(dispositivo);
  } catch (error) {
    console.error(error);
    createDispositivoError(res, error);
  }
};

/** 
 * Recupera um dispositivo pelo ID.
 * GET /dispositivos/:id
 */

const read = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Recupera dados de um dispositivo específico (com características).'
  */
  const { id } = req.params;
  try {
    const dispositivo = await getDispositivoById(id);
    if (!dispositivo) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Dispositivo não encontrado" });
    } else {
      res.status(StatusCodes.OK).json(dispositivo);
    }
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};

/** 
 * Atualiza um dispositivo existente.
 * PUT /dispositivos/:id
 * Espera no body (parcial ou completo): { fabricante, modelo, caracteristicas }
 */

const update = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Atualiza dados de um dispositivo existente (com características).'
  */
  const { id } = req.params;
  const updatedData: Partial<CreateDispositivoDTO> = {
    fabricante: req.body.fabricante,
    modelo: req.body.modelo,
    caracteristicas: req.body.caracteristicas, // { tipo, descricao }[]
  };

  try {
    const updated = await updateDispositivo(id, updatedData);
    if (!updated) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Dispositivo não encontrado para atualização" });
    } else {
      res.status(StatusCodes.OK).json(updated);
    }
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};

const remove = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Remove um dispositivo existente.'
  */
  const { id } = req.params;
  try {
    const deleted = await deleteDispositivo(id);
    if (!deleted) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Dispositivo não encontrado para exclusão" });
    } else {
      res.status(StatusCodes.NO_CONTENT).send();
    }
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};

export default { index, create, read, update, remove };
