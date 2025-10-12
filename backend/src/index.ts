import express from "express";
import dotenv from "dotenv";
import router from "./router/index";
import session from "express-session";
import { v4 as uuidv4 } from "uuid";

import { validateEnv } from "./utils/validateEnv";
import swaggerUi from "swagger-ui-express";
import swaggerFile from "./swagger-output.json";
import cors from "cors";
import crypto from "crypto";
import authRouter from "./resources/auth/auth.router";

declare module "express-session" {
  interface SessionData {
    uid: string; // id do usuário logado
    userTypeId: string; // tipo do usuário (ex: "0" admin, "1" usuário, "2" suporte)
  }
}

dotenv.config();
validateEnv();

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001", 10);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(
  session({
    genid: () => uuidv4(),
    secret:
      process.env.SESSION_SECRET ?? crypto.randomBytes(64).toString("hex"),
    resave: true,
    saveUninitialized: true,
    cookie: {
      maxAge: 10 * 24 * 60 * 60 * 1000, // 10 dias
      sameSite: "lax", // garante envio do cookie cross-origin em dev
      secure: false, // false em localhost, true só em produção com HTTPS
    },
  })
);

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api", swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.use(router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor: http://localhost:${PORT}`);
});
