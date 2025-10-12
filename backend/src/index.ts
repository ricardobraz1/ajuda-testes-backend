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
import { RedisStore } from "connect-redis";
import Redis from "ioredis";

declare module "express-session" {
  interface SessionData {
    uid: string; // id do usuário logado
    userTypeId: string; // tipo do usuário (ex: "0" admin, "1" usuário)
  }
}

dotenv.config();
validateEnv();

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001", 10);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
    credentials: true,
  })
);

async function setupSession() {
  const sessionOptions: session.SessionOptions = {
    genid: () => uuidv4(),
    secret:
      process.env.SESSION_SECRET ?? crypto.randomBytes(64).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 10 * 24 * 60 * 60 * 1000, // 10 dias
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  };

  // Caso produção com Redis disponível
  if (process.env.NODE_ENV === "production" && process.env.REDIS_URL) {
    console.log("Configurando Redis como store de sessão...");

    app.use("/api/auth", authRouter);
    app.use("/api", swaggerUi.serve, swaggerUi.setup(swaggerFile));
    try {
      const redisClient = new Redis(process.env.REDIS_URL, {
        tls: { rejectUnauthorized: false },
        retryStrategy: (times) => Math.min(times * 50, 2000), // reconexão incremental
        reconnectOnError: (err) => {
          console.error("Redis erro, tentando reconexão:", err.message);
          return true;
        },
      });

      await redisClient.ping();
      console.log("Conectado ao Redis externo com sucesso");

      // Teste básico de integridade
      await redisClient.set("test_key", "hello");
      const testValue = await redisClient.get("test_key");
      await redisClient.del("test_key");
      console.log("Teste Redis básico OK:", testValue);

      const store = new RedisStore({
        client: redisClient,
        prefix: "sess:",
        ttl: 60 * 60 * 24 * 10, // 10 dias (mesmo do cookie)
      });

      sessionOptions.store = store;
      console.log("Sessões configuradas com RedisStore");
    } catch (err) {
      console.error(
        "Falha ao conectar ao Redis. Usando MemoryStore local.",
        err
      );
    }
  } else {
    console.log("Usando MemoryStore local (modo dev ou sem REDIS_URL)");
  }

  app.use(session(sessionOptions));
  console.log(
    `Store ativo: ${sessionOptions.store ? "RedisStore" : "MemoryStore"}`
  );
}

setupSession().then(() => {
  app.use(express.json());
  app.use("/api", swaggerUi.serve, swaggerUi.setup(swaggerFile));
  app.use(router);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor iniciado em http://localhost:${PORT}`);
  });
});
