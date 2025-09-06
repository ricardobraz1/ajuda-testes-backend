import { Request, Response } from "express";
import { CreateDispositivoDTO } from "./dispositivo.types";
import { 
    createDispositivo, 
    getAllDispositivos, 
    deleteDispositivo, 
    getDispositivoById, 
    updateDispositivo 
} from "./dispositivo.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import createDispositivoError from "./dispositivo.errors";

const index = async (req: Request, res: Response) => {
    try {
        const dispositivos = await getAllDispositivos();
        res.status(StatusCodes.OK).json(dispositivos);
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }
};

const create = async (req: Request, res: Response) => {
    /*
    #swagger.summary = 'Adiciona um novo dispositivo na base.'
    #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/CreateDispositivoDto' }
    }
    #swagger.responses[200] = {
        schema: { $ref: '#/definitions/Dispositivo' }
    }
    */
    const newDispositivo = req.body as CreateDispositivoDTO;
    try {
        const dispositivo = await createDispositivo(newDispositivo);
        res.status(StatusCodes.CREATED).json(dispositivo);
    } catch (error) {
        createDispositivoError(res, error);
    }
};

const read = async (req: Request, res: Response) => {
    /*
    #swagger.summary = 'Recupera dados de um dispositivo específico.'
    #swagger.parameters['id'] = { description: 'ID do dispositivo' }
    #swagger.responses[200] = {
        schema: { $ref: '#/definitions/Dispositivo' }
    }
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
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }
};

const update = async (req: Request, res: Response) => {
    const { id } = req.params;
    const updatedData = req.body as Partial<CreateDispositivoDTO>;
    try {
        const updated = await updateDispositivo(id, updatedData);
        if (!updated) {
            res.status(StatusCodes.NOT_FOUND).json({ message: "Dispositivo não encontrado para atualização" });
        } else {
            res.status(StatusCodes.OK).json(updated);
        }
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }
};

const remove = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const deleted = await deleteDispositivo(id);
        if (!deleted) {
            res.status(StatusCodes.NOT_FOUND).json({ message: "Dispositivo não encontrado para exclusão" });
        } else {
            res.status(StatusCodes.NO_CONTENT).send();
        }
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }
};

export default { index, create, read, update, remove };
