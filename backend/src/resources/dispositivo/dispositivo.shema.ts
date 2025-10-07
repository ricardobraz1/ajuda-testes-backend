import Joi from "joi";

const caracteristicaSchema = Joi.object({
  tipo: Joi.string().min(1).max(50).required(),
  descricao: Joi.string().min(1).max(100).required(),
});

const schema = Joi.object({
  fabricante: Joi.string().min(2).max(100).required(),
  modelo: Joi.string().min(1).max(100).required(),
  photos: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().min(1).required(),
        src: Joi.string().uri().required(),
      })
    )
    .min(1)
    .required(),
  caracteristicas: Joi.array().items(caracteristicaSchema).required(),
});

// schema para batch (lista de dispositivos)
export const schemaBatch = Joi.array()
  .items(schema)
  .min(1)
  .max(100) // limite de segurança
  .required()
  .messages({
    "array.base": "O payload deve ser uma lista de dispositivos.",
    "array.min": "É necessário enviar pelo menos 1 dispositivo.",
    "array.max": "O limite máximo é de 100 dispositivos por requisição.",
  });

export const pesquisaSchema = Joi.object({
  caracteristicas: Joi.array()
    .items(caracteristicaSchema)
    .min(1)
    .required()
    .messages({
      "array.min":
        "É necessário fornecer pelo menos uma característica para a pesquisa.",
    }),
});

export default schema;
