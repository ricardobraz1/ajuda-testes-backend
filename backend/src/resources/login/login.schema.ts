import Joi from "joi";

export const usuarioSchema = Joi.object().keys({
  username: Joi.string().min(4).max(45).required(),
  nome: Joi.string().min(3).max(45).required(),
  nascimento: Joi.date().required,
  email: Joi.string().max(100).required,
  celular: Joi.string().max(50).required,
});
