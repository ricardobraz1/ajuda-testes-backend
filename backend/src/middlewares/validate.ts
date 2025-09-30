import { Request, Response, NextFunction } from "express";
import { Schema } from "joi";
import { StatusCodes } from "http-status-codes";

const validate = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      convert: true, // garante que lowercase, trim e default sejam aplicados
      stripUnknown: true, // opcional: remover campos extras não definidos no schema
    });

    if (error) {
      const fieldErrors: Record<string, string> = {};
      error.details.forEach((detail) => {
        const field = detail.path[0] as string;
        if (!fieldErrors[field]) {
          fieldErrors[field] = detail.message;
        }
      });

      return res.status(StatusCodes.BAD_REQUEST).json({ fieldErrors });
    }

    // Substitui o req.body pelo valor validado/convertido
    req.body = value;

    next();
  };
};

export default validate;
