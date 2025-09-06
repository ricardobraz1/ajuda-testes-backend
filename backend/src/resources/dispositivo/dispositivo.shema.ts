import Joi from "joi";

const schema = Joi.object({
  tx_fabricante: Joi.string().min(2).max(100).required(),
  tx_modelo: Joi.string().min(1).max(100).required(),
});

export default schema;
