import { Request, Response } from "express";
import {
  ChangePasswordDTO,
  CreateUsuarioDTO,
  UpdateUsuarioDTO,
} from "./user.types";
import {
  createUsuario,
  getUsuarios,
  getUsuario,
  updateUsuario,
  deleteUsuario,
  getUsuarioByUserName,
  getUsuarioByEmail,
  getUsuarioByCelular,
  changePasswordUsuario,
  getUsuarioById,
  getUsuariosMetrics,
} from "./user.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { DefaultError } from "../error/erros";

/* Listagem de usuários */
const index = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Listagem dos usuários'
    #swagger.responses[200] = {
      schema: {$ref: '#/definitions/User'}
    }
  */
  try {
    const users = await getUsuarios();
    const formattedUsers = users.map((user) => ({
      ...user,
      nascimento: user.nascimento.toISOString().split("T")[0],
    }));
    res.status(StatusCodes.OK).json(formattedUsers);
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Criação de usuário */
const create = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Adicionar um novo usuário na base.'
    #swagger.parameters['body'] = {
      in: 'body',
      schema: { $ref: '#/definitions/CreateUsuarioDTO' }
    }
    #swagger.responses[201] = { schema: { $ref: '#/definitions/User' } }
    #swagger.responses[400] = { description: 'Campo cadastrado' }
  */
  const newUser = req.body as CreateUsuarioDTO;

  try {
    if (await getUsuarioByUserName(newUser.username)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "username",
        message: "Username cadastrado",
      });
    }

    if (await getUsuarioByEmail(newUser.email)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "email",
        message: "E-mail cadastrado",
      });
    }

    if (await getUsuarioByCelular(newUser.celular)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "celular",
        message: "Celular cadastrado",
      });
    }

    const user = await createUsuario(newUser);
    res.status(StatusCodes.CREATED).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Recuperar usuário específico */
const read = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Recuperar dados de um usuário específico'
    #swagger.parameters['idUsuario'] = {description: 'ID do usuário'}
    #swagger.responses[200] = { schema: {$ref: '#/definitions/User'} }
    #swagger.responses[404] = { description: 'Usuário não encontrado' }
  */
  const idUsuario = req.params.id;
  try {
    const user = await getUsuario(idUsuario);
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Usuário não encontrado",
      });
    }
    const formattedUser = {
      ...user,
      nascimento: user.nascimento.toISOString().split("T")[0],
    };
    res.status(StatusCodes.OK).json(formattedUser);
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Atualizar usuário */
const update = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Atualizar um usuário na base.'
    #swagger.parameters['idUsuario'] = {description: 'ID do usuário'}
    #swagger.parameters['body'] = { in: 'body', schema: { $ref: '#/definitions/UpdateUsuarioDTO' } }
    #swagger.responses[200] = { schema: { $ref: '#/definitions/User' } }
    #swagger.responses[400] = { description: 'Campo cadastrado' }
    #swagger.responses[404] = { description: 'Usuário não encontrado' }
  */
  const idUsuario = req.params.id;
  const updatedData = req.body as UpdateUsuarioDTO;

  try {
    const existingUsername = await getUsuarioByUserName(updatedData.username);
    if (existingUsername && existingUsername.idUsuario !== idUsuario) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "username",
        message: "Username cadastrado",
      });
    }

    const existingEmail = await getUsuarioByEmail(updatedData.email);
    if (existingEmail && existingEmail.idUsuario !== idUsuario) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "email",
        message: "E-mail cadastrado",
      });
    }

    const existingCelular = await getUsuarioByCelular(updatedData.celular);
    if (existingCelular && existingCelular.idUsuario !== idUsuario) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "celular",
        message: "Celular cadastrado",
      });
    }

    const updatedUser = await updateUsuario(idUsuario, updatedData);
    if (!updatedUser) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Usuário não encontrado",
      });
    }

    const formattedUser = {
      ...updatedUser,
      nascimento: updatedUser.nascimento.toISOString().split("T")[0],
    };
    res.status(StatusCodes.OK).json(formattedUser);
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Deletar usuário */
const remove = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Deletar um usuário específico'
    #swagger.parameters['id'] = {description: 'ID do usuário'}
    #swagger.responses[204] = { description: 'NO_CONTENT' }
    #swagger.responses[404] = { description: 'Usuário não encontrado' }
  */
  const { id } = req.params;
  try {
    const result = await deleteUsuario(id);
    if (result === true) res.status(StatusCodes.NO_CONTENT).json();
    else
      res.status(StatusCodes.NOT_FOUND).json({
        message: "Usuário não encontrado",
      });
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Alterar senha */
const changePassword = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Alterar a senha de um usuário específico'
    #swagger.parameters['id'] = {description: 'ID do usuário'}
    #swagger.parameters['body'] = { in: 'body', schema: { $ref: '#/definitions/ChangePasswordDTO' } }
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[400] = { description: 'BAD_REQUEST' }
  */
  const idUsuario = req.params.id;
  const { oldPassword, newPassword } = req.body as ChangePasswordDTO;
  try {
    const ok = await changePasswordUsuario(idUsuario, oldPassword, newPassword);
    if (ok)
      res.status(StatusCodes.OK).json({
        message: ReasonPhrases.OK,
      });
    else
      res.status(StatusCodes.BAD_REQUEST).json({
        message: "Senha atual incorreta",
      });
  } catch (err) {
    DefaultError(res, err);
  }
};

const selfRemove = async (req: Request, res: Response) => {
  /**
   * #swagger.summary = 'Deletar a própria conta do usuário autenticado'
   * #swagger.responses[204] = { description: 'NO_CONTENT' }
   * #swagger.responses[500] = { description: 'Erro ao destruir a sessão' }
   */
  const idUsuario = req.session.uid!;
  try {
    await deleteUsuario(idUsuario);
    req.session.destroy((err) => {
      if (err) {
        // Não consegue destruir a sessão, mas a conta foi deletada
        // Apenas loga o erro, mas envia sucesso para o cliente
        console.error("Erro ao destruir a sessão:", err);
      }
      res.clearCookie("connect.sid");
      return res.status(StatusCodes.NO_CONTENT).send();
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

const metrics = async (_req: Request, res: Response) => {
  try {
    const overview = await getUsuariosMetrics();
    res.status(StatusCodes.OK).json(overview);
  } catch (err) {
    DefaultError(res, err);
  }
};

export default {
  index,
  create,
  read,
  update,
  remove,
  changePassword,

  selfRemove,
  metrics,
};
