import { Request, Response } from "express";
import {
  CreateDispositivoDTO,
  PesquisaDispositivoDTO,
  CriterioPesquisa,
} from "./dispositivo.types";
import {
  createDispositivo,
  getAllDispositivos,
  deleteDispositivo,
  getDispositivoById,
  updateDispositivo,
  findMatchingDispositivos,
  GeminiService,
} from "./dispositivo.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import createDispositivoError from "./dispositivo.errors";
import { createManyDispositivos } from "./dispositivo.service";

/**
 * Pesquisa dispositivos por características.
 * POST /dispositivos/pesquisa
 * Espera no body: { caracteristicas: [ { tipo, descricao }, ... ] }
 * Exemplo: { caracteristicas: [ { tipo: "ram", descricao: "4GB" }, { tipo: "camera", descricao: "12MP" } ] }
 * Ou com texto livre: { caracteristicas: [ { tipo: "texto_livre", descricao: "quero um celular com 4GB de RAM e câmera de 12MP" } ] }
 *
 * Se o usuário estiver logado, o ID do usuário será capturado da sessão e passado para o serviço de matching.
 * Isso permite que o histórico de pesquisas seja salvo corretamente.
 */

const pesquisa = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Pesquisa dispositivos por características (ex: RAM = 4GB, Camera = 12MP).'
  */
  try {
    const idUsuario = req.session.uid;

    const { caracteristicas } = req.body as PesquisaDispositivoDTO;

    if (!caracteristicas || caracteristicas.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message:
          "O campo 'caracteristicas' é obrigatório e deve conter ao menos uma característica.",
      });
    }

    const textoLivre = caracteristicas.find(
      (c) => c.tipo === "texto_livre"
    )?.descricao;
    const criteriosSemTextoLivre = caracteristicas.filter(
      (c) => c.tipo !== "texto_livre"
    );

    let criteriosDoGemini: CriterioPesquisa[] = [];
    if (textoLivre) {
      criteriosDoGemini = await GeminiService.extract(textoLivre);
    }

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

    console.log(unicos);
    const dispositivos = await findMatchingDispositivos(unicos, idUsuario);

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
