import Joi from "joi";

const caracteristicaSchema = Joi.object({
  tipo: Joi.string().min(1).max(50).required(),
  descricao: Joi.string().min(1).max(100).required(),
});

const schema = Joi.object({
  fabricante: Joi.string().min(2).max(100).required(),
  modelo: Joi.string().min(1).max(100).required(),
  caracteristicas: Joi.array().items(caracteristicaSchema).required(),
});

export default schema;
