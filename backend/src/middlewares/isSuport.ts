import { NextFunction, Request, Response } from "express";
import { ReasonPhrases, StatusCodes } from "http-status-codes";

export const isSuport = (req: Request, res: Response, next: NextFunction) => {
  if (req.session.userTypeId && req.session.userTypeId === "2") {
    next();
  } else {
    res.status(StatusCodes.FORBIDDEN).send(ReasonPhrases.FORBIDDEN);
  }
};
