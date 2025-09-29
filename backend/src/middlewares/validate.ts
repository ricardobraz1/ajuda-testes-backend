import { Request, Response, NextFunction } from "express";
import { Schema } from "joi";
import { StatusCodes } from "http-status-codes";

const validate = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      // Cria um objeto com o campo como chave e a mensagem como valor
      const fieldErrors: Record<string, string> = {};
      error.details.forEach((detail) => {
        // O detail.path é um array, pega o primeiro item como nome do campo
        const field = detail.path[0] as string;
        // Só mantém a primeira mensagem por campo
        if (!fieldErrors[field]) {
          fieldErrors[field] = detail.message;
        }
      });

      return res.status(StatusCodes.BAD_REQUEST).json({ fieldErrors });
    }

    next();
  };
};

export default validate;
