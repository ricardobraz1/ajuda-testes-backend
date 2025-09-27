import Joi from "joi";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{5,}$/;

export const usuarioCreateSchema = Joi.object().keys({
  username: Joi.string().min(4).max(45).required(),
  nome: Joi.string().min(3).max(45).required(),
  nascimento: Joi.date().required(),
  email: Joi.string().max(100).required(),
  celular: Joi.string().max(50).required(),
  password: Joi.string().min(5).pattern(passwordRegex).required().messages({
    "string.pattern.base":
      "A senha deve ter pelo menos 5 caracteres, incluindo 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial.",
  }),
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
  newPassword: Joi.string()
    .pattern(passwordRegex)
    .required()
    .messages({
      "string.pattern.base":
        "A senha deve ter pelo menos 5 caracteres, incluindo 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial.",
    })
    .min(5)
    .required(),
});
