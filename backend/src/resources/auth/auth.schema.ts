import Joi from "joi";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{5,}$/;

export const authSignUpSchema = Joi.object().keys({
  username: Joi.string().min(4).max(45).required(),
  nome: Joi.string().min(3).max(45).required(),
  nascimento: Joi.date().required(),
  email: Joi.string().max(100).required(),
  celular: Joi.string().max(50).required(),
  password: Joi.string().min(5).pattern(passwordRegex).required().messages({
    "string.pattern.base":
      "A senha deve ter pelo menos 5 caracteres, incluindo 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial.",
  }),
});
