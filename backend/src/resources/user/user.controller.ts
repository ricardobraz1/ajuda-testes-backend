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
} from "./user.service";
import { StatusCodes } from "http-status-codes";
import { DefaultError } from "../error/erros";

const index = async (req: Request, res: Response) => {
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

const create = async (req: Request, res: Response) => {
  const newUser = req.body as CreateUsuarioDTO;
  try {
    if (await getUsuarioByUserName(newUser.username)) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "Username já cadastrado",
      });
    }

    if (await getUsuarioByEmail(newUser.email)) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "E-mail já cadastrado",
      });
    }

    if (await getUsuarioByCelular(newUser.celular)) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "Celular já cadastrado",
      });
    }

    const user = await createUsuario(newUser);
    res.status(StatusCodes.CREATED).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

const read = async (req: Request, res: Response) => {
  const idUsuario = req.params.id;
  try {
    const user = await getUsuario(idUsuario);
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        error: "Usuário não encontrado",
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

const update = async (req: Request, res: Response) => {
  const idUsuario = req.params.id;
  const updatedData = req.body as UpdateUsuarioDTO;

  try {
    const existingUsername = await getUsuarioByUserName(updatedData.username);
    if (existingUsername && existingUsername.idUsuario !== idUsuario) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "Este username já está em uso.",
      });
    }

    const existingEmail = await getUsuarioByEmail(updatedData.email);
    if (existingEmail && existingEmail.idUsuario !== idUsuario) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "Este e-mail já está em uso.",
      });
    }

    const existingCelular = await getUsuarioByCelular(updatedData.celular);
    if (existingCelular && existingCelular.idUsuario !== idUsuario) {
      return res.status(StatusCodes.CONFLICT).json({
        error: "Este celular já está em uso.",
      });
    }

    const updatedUser = await updateUsuario(idUsuario, updatedData);
    if (!updatedUser) {
      return res.status(StatusCodes.NOT_FOUND).json({
        error: "Usuário não encontrado",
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

const remove = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await deleteUsuario(id);
    if (result === true) {
      return res.status(StatusCodes.NO_CONTENT).send();
    } else {
      return res.status(StatusCodes.NOT_FOUND).json({
        error: "Usuário não encontrado",
      });
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

const changePassword = async (req: Request, res: Response) => {
  const idUsuario = req.params.id;
  const { oldPassword, newPassword } = req.body as ChangePasswordDTO;
  try {
    const ok = await changePasswordUsuario(idUsuario, oldPassword, newPassword);
    if (ok) {
      return res.status(StatusCodes.NO_CONTENT).send();
    } else {
      return res.status(StatusCodes.BAD_REQUEST).json({
        error: "A senha atual está incorreta",
      });
    }
  } catch (err) {
    DefaultError(res, err);
  }
};

const selfRemove = async (req: Request, res: Response) => {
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

export default {
  index,
  create,
  read,
  update,
  remove,
  changePassword,
  selfRemove,
};
