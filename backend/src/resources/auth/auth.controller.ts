import { Request, Response } from "express";
import { SignUpDTO, LoginDTO } from "./auth.types";
import {
  createUsuario,
  getUsuarioByUserName,
  getUsuario,
  getUsuarioByEmail,
  getUsuarioByCelular,
} from "../user/user.service";
import { StatusCodes } from "http-status-codes";
import { DefaultError } from "../error/erros";
import { CheckCredentials } from "./auth.service";

/* Cadastro */
const signup = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Adiciona um novo usuário no sistema.'
    #swagger.parameters['body'] = {
      in: 'body',
      schema: { $ref: '#/definitions/SignUpDTO' }
    }
    #swagger.responses[201] = { schema: { $ref: '#/definitions/User' } }
    #swagger.responses[400] = { description: 'Campo cadastrado' }
  */
  const data = req.body as SignUpDTO;

  try {
    if (await getUsuarioByUserName(data.username)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "username",
        message: "Username cadastrado",
      });
    }

    if (await getUsuarioByEmail(data.email)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "email",
        message: "E-mail cadastrado",
      });
    }

    if (await getUsuarioByCelular(data.celular)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "celular",
        message: "Celular cadastrado",
      });
    }

    // Criar o usuário depois das validações
    const user = await createUsuario({ ...data, tipo: "1" });
    return res.status(StatusCodes.CREATED).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Login */
const login = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer login do usuário no sistema.'
    #swagger.parameters['body'] = {
      in: 'body',
      schema: { $ref: '#/definitions/LoginDTO' }
    }
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[401] = { description: 'Não autorizado' }
  */
  const data = req.body as LoginDTO;

  try {
    const user = await CheckCredentials(data);

    if (!user) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        message: "Credenciais inválidas",
      });
    }

    req.session.uid = user.idUsuario;
    req.session.userTypeId = user.tipo;

    return res.status(StatusCodes.OK).json({
      message: "Login realizado com sucesso",
      user: {
        idUsuario: user.idUsuario,
        username: user.username,
        tipo: user.tipo,
      },
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Logout */
const logout = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer logout do usuário no sistema.'
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[400] = { description: 'Usuário não logado' }
  */
  try {
    if (!req.session || !req.session.uid) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Usuário não logado" });
    }

    req.session.destroy((err) => {
      if (err) {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: "Erro ao encerrar sessão" });
      }

      res.clearCookie("connect.sid");
      return res
        .status(StatusCodes.OK)
        .json({ message: "Logout realizado com sucesso" });
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Obter dados do usuário logado */
const me = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer Obter dados do usuário logado no sistema.'
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[401] = { description: 'Não autenticado' }
  */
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
    return res.status(StatusCodes.OK).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

export default { signup, login, logout, me };
