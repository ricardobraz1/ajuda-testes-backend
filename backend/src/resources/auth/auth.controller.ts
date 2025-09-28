import { Request, Response } from "express";
import { SignUpDTO, LoginDTO } from "./auth.types";
import {
  createUsuario,
  getUsuarioByUserName,
  getUsuario,
} from "../user/user.service";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import { DefaultError } from "../error/erros";
import { CheckCredentials } from "./auth.service";

const signup = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Adiciona um novo usuário no sistema.'
        #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/SignUpDTO' }
        }
        #swagger.responses[200] = {
        schema: { $ref: '#/definitions/User' }
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
  */
  const data = req.body as SignUpDTO;
  try {
    if (await getUsuarioByUserName(data.username)) {
      res.status(StatusCodes.BAD_REQUEST).send(ReasonPhrases.BAD_REQUEST);
    } else {
      const user = await createUsuario({ ...data, tipo: "1" });
      res.status(StatusCodes.CREATED).json(user);
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

const login = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Fazer login do usuário no sistema.'
        #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/LoginDTO' }
        }
        #swagger.responses[200] = {
        description: 'OK'
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
  */
  const data = req.body as LoginDTO;
  try {
    const user = await CheckCredentials(data);
    if (user) {
      req.session.uid = user.idUsuario;
      req.session.userTypeId = user.tipo;
      res.status(StatusCodes.OK).json(ReasonPhrases.OK);
    } else {
      res.status(StatusCodes.UNAUTHORIZED).json(ReasonPhrases.UNAUTHORIZED);
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

const logout = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Fazer logout do usuário no sistema.'
        #swagger.responses[200] = {
        description: 'OK'
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
  */
  try {
    if (req.session.uid) {
      req.session.destroy((err) => {
        if (err) {
          res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .send(ReasonPhrases.INTERNAL_SERVER_ERROR);
        } else {
          res.clearCookie("connect.sid");
          res.status(StatusCodes.OK).send(ReasonPhrases.OK);
        }
      });
    } else {
      res.status(StatusCodes.BAD_REQUEST).send("Usuário não está logado");
    }
  } catch (error) {
    DefaultError(res, error);
  }
};

const me = async (req: Request, res: Response) => {
  try {
    if (!req.session || !req.session.uid) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Não autenticado" });
    }

    const user = await getUsuario(req.session.uid);

    if (!user) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Usuário não encontrado" });
    }

    res.status(StatusCodes.OK).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

export default { signup, login, logout, me };
