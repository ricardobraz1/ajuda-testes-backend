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
  changePasswordUsuario,
} from "./user.service";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { DefaultError } from "../error/erros";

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
      nascimento: user.nascimento.toISOString().split("T")[0], // só a data
    }));

    res.status(StatusCodes.OK).json(formattedUsers);
  } catch (err) {
    DefaultError(res, err);
  }
};

const create = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Adicionar um novo usuário na base.'
        #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/CreateUsuarioDTO' }
        }
        #swagger.responses[200] = {
        schema: { $ref: '#/definitions/User' }
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
  */
  const newUser = req.body as CreateUsuarioDTO;
  try {
    if (await getUsuarioByUserName(newUser.username)) {
      res.status(StatusCodes.BAD_REQUEST).send(ReasonPhrases.BAD_REQUEST);
    } else {
      const user = await createUsuario(newUser);
      res.status(StatusCodes.CREATED).json(user);
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

const read = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Recuperar dados de um usuário específico'
        #swagger.parameters['idUsuario'] = {description: 'ID do usuário' }
        #swagger.responses[200] = {
        schema: {$ref: '#/definitions/User'}
        }
  */
  const idUsuario = req.params.id;
  try {
    const user = await getUsuario(idUsuario);

    if (!user) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ error: "Usuário não encontrado" });
    }
    const formattedUser = {
      ...user,
      nascimento: user.nascimento.toISOString().split("T")[0], // só a data
    };

    res.status(StatusCodes.OK).json(formattedUser);
  } catch (err) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .send(ReasonPhrases.INTERNAL_SERVER_ERROR);
  }
};

const update = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Atualizar um usuário na base.'
        #swagger.parameters['idUsuario'] = {description: 'ID do usuário' }
        #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/UpdateUsuarioDTO' }
        }
        #swagger.responses[200] = {
        schema: { $ref: '#/definitions/User' }
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
  */
  const idUsuario = req.params.id;
  const user = req.body as UpdateUsuarioDTO;
  try {
    const updatedUser = await updateUsuario(idUsuario, user);

    if (!updatedUser) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ error: "Usuário não encontrado" });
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

const remove = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Deletar um usuário específico'
        #swagger.parameters['id'] = {description: 'ID do usuário' }
        #swagger.responses[204] = {
        description: 'NO_CONTENT'
        }
        #swagger.responses[404] = {
        description: 'Usuário não encontrado'
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
    */
  const { id } = req.params;
  try {
    const result = await deleteUsuario(id);
    if (result === true) res.status(StatusCodes.NO_CONTENT).json();
    else
      res
        .status(StatusCodes.NOT_FOUND)
        .json({ error: "Usuario não encontrado" });
  } catch (err) {
    DefaultError(res, err);
  }
};

const changePassword = async (req: Request, res: Response) => {
  /*
        #swagger.summary = 'Alterar a senha de um usuário específico'
        #swagger.parameters['id'] = {description: 'ID do usuário' }
        #swagger.parameters['body'] = {
        in: 'body',
        schema: { $ref: '#/definitions/ChangePasswordDTO' }
        }
        #swagger.responses[204] = {
        description: 'NO_CONTENT'
        }
        #swagger.responses[400] = {
        description: 'BAD_REQUEST'
        }
        #swagger.responses[403] = {
        description: 'Fobidden'
        }
    */
  const idUsuario = req.params.id;
  const { newPassword, oldPassword } = req.body as ChangePasswordDTO;
  try {
    const ok = await changePasswordUsuario(idUsuario, oldPassword, newPassword);
    if (ok) {
      res.status(StatusCodes.OK).send(ReasonPhrases.OK);
    } else {
      res.status(StatusCodes.BAD_REQUEST).send(ReasonPhrases.BAD_REQUEST);
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

export default { index, create, read, update, remove, changePassword };
