import Joi from "joi";

export const usuarioCreateSchema = Joi.object().keys({
  username: Joi.string().min(4).max(45).required(),
  nome: Joi.string().min(3).max(45).required(),
  nascimento: Joi.date().required(),
  email: Joi.string().max(100).required(),
  celular: Joi.string().max(50).required(),
  password: Joi.string().min(5).required(),
  tipo: Joi.string().valid("0", "1").required(),
});

export const usuarioUpdateSchema = Joi.object().keys({
  username: Joi.string().min(4).max(45).required(),
  nome: Joi.string().min(3).max(45).required(),
  email: Joi.string().max(100).required(),
  celular: Joi.string().max(50).required(),
  tipo: Joi.string().valid("0", "1").required(),
});

export const usuarioChangePWSchema = Joi.object().keys({
  oldPassword: Joi.string().min(5).required(),
  newPassword: Joi.string().min(5).required(),
});
