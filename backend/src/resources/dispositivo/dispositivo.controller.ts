import { Request, Response } from "express";
import {
  CreateDispositivoDTO,
  PesquisaDispositivoDTO,
} from "./dispositivo.types";
import {
  createDispositivo,
  getAllDispositivos,
  deleteDispositivo,
  getDispositivoById,
  updateDispositivo,
  findMatchingDispositivos,
} from "./dispositivo.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import createDispositivoError from "./dispositivo.errors";
import { createManyDispositivos } from "./dispositivo.service";
import { CriterioPesquisa } from '../gemini/gemini.types';
import { GeminiService } from "../gemini/gemini.service"; 

/**
 * Pesquisa dispositivos por características.
 * POST /dispositivos/pesquisa
 * Exemplo de body para usar na requisicao post
 * 
  {
  "caracteristicas": [
    { "tipo": "RAM", "descricao": "12GB" },
    { "tipo": "ROM", "descricao": "256GB" }
  ]
}
 * Retorna dispositivos que correspondem aos critérios fornecidos.
 */

const pesquisa = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Pesquisa dispositivos por características (ex: RAM = 4GB, Camera = 12MP).'
  */
  try {
    const { caracteristicas } = req.body as PesquisaDispositivoDTO;

    if (!caracteristicas || caracteristicas.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message:
          "O campo 'caracteristicas' é obrigatório e deve conter ao menos uma característica.",
      });
    }

    // separa texto_livre
    const textoLivre = caracteristicas.find(c => c.tipo === "texto_livre")?.descricao;
    const criteriosSemTextoLivre = caracteristicas.filter(c => c.tipo !== "texto_livre");

    let criteriosDoGemini: CriterioPesquisa[] = [];
    if (textoLivre) {
      criteriosDoGemini = await GeminiService.extract(textoLivre);
    }

    // junta e dá prioridade para os critérios manuais
    const criteriosMap = new Map<string, CriterioPesquisa>();
    for (const c of criteriosSemTextoLivre) {
      criteriosMap.set(c.tipo, c);
    }
    for (const c of criteriosDoGemini) {
      if (!criteriosMap.has(c.tipo)) {
        criteriosMap.set(c.tipo, c);
      }
    }
    const unicos = Array.from(criteriosMap.values());

    console.log(unicos)
    // agora chama o serviço de matching
    const dispositivos = await findMatchingDispositivos(unicos);

    if (dispositivos.length === 0) {
      return res.status(StatusCodes.OK).json({
        message:
          "Nenhum dispositivo encontrado com as características solicitadas.",
      });
    }

    res.status(StatusCodes.OK).json(dispositivos);
  } catch (error) {
    console.error("Erro na pesquisa de dispositivos:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Ocorreu um erro inesperado durante a pesquisa.",
    });
  }
};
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
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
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
    photos: req.body.photos,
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
      res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Dispositivo não encontrado" });
    } else {
      res.status(StatusCodes.OK).json(dispositivo);
    }
  } catch (error) {
    console.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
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
    photos: req.body.photos,
    caracteristicas: req.body.caracteristicas, // { tipo, descricao }[]
  };

  try {
    const updated = await updateDispositivo(id, updatedData);
    if (!updated) {
      res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Dispositivo não encontrado para atualização" });
    } else {
      res.status(StatusCodes.OK).json(updated);
    }
  } catch (error) {
    console.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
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
      res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Dispositivo não encontrado para exclusão" });
    } else {
      res.status(StatusCodes.NO_CONTENT).send();
    }
  } catch (error) {
    console.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};

/**
 * Cria vários dispositivos de uma vez (batch).
 * POST /dispositivos/batch
 * Espera no body: [ { fabricante, modelo, caracteristicas }, ... ]
 */

const createMany = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Adiciona uma lista de dispositivos de uma só vez.'
  */
  const dispositivos: CreateDispositivoDTO[] = req.body;

  try {
    const novosDispositivos = await createManyDispositivos(dispositivos);
    res.status(StatusCodes.CREATED).json(novosDispositivos);
  } catch (error) {
    console.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
};

export default { index, create, read, update, remove, pesquisa, createMany };
