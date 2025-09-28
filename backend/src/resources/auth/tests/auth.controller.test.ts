import request from "supertest";
import express from "express";
import session from "express-session";
import authRouter from "../auth.router";
import {
  mockUsers,
  newUserMock,
  anotherUserMock,
} from "../../../tests/mocks/usuarios";
import { compare } from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { DefaultError } from "../../error/erros";

// Mock do user.service
jest.mock("../../user/user.service", () => ({
  getUsuario: jest.fn((idUsuario: string) => {
    return mockUsers.find((u) => u.idUsuario === idUsuario) || null;
  }),
  getUsuarioByUserName: jest.fn((username: string) => {
    return mockUsers.find((u) => u.username === username) || null;
  }),
  createUsuario: jest.fn((data) => {
    const newUser = { ...data, idUsuario: "novo-id" };
    mockUsers.push(newUser as any);
    return newUser;
  }),
}));

// Mock do PrismaClient (se necessário)
jest.mock("@prisma/client", () => {
  const actual = jest.requireActual("@prisma/client");
  return {
    ...actual,
    PrismaClient: jest.fn().mockImplementation(() => ({
      usuario: {
        findFirst: jest.fn(({ where }: any) => {
          return mockUsers.find((u) => u.username === where.username) || null;
        }),
        create: jest.fn(({ data }: any) => {
          const novoUsuario = { ...data, idUsuario: "novo-id" };
          mockUsers.push(novoUsuario as any);
          return novoUsuario;
        }),
      },
    })),
  };
});

// Mock bcrypt
jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
  hash: jest.fn((pwd: string) => `hashed-${pwd}`),
  genSalt: jest.fn(() => "salt"),
}));

describe("Auth Router", () => {
  let app: express.Express;
  let agent: ReturnType<typeof request.agent>;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use(
      session({
        secret: "test-secret",
        resave: false,
        saveUninitialized: true,
      })
    );
    app.use("/auth", authRouter);

    agent = request.agent(app);
  });

  const loginUser = async (username: string, password: string) => {
    (compare as jest.Mock).mockResolvedValue(true);
    await agent.post("/auth/login").send({ username, password });
  };

  // ============================
  // TESTES DE SIGNUP
  // ============================
  it("deve cadastrar um usuário no /signup", async () => {
    const res = await request(app).post("/auth/signup").send(newUserMock);
    expect(res.status).toBe(StatusCodes.CREATED);
    expect(res.body.username).toBe(newUserMock.username);
  });

  it("não deve cadastrar se usuário já existe", async () => {
    const res = await request(app)
      .post("/auth/signup")
      .send({ ...newUserMock, username: mockUsers[0].username });
    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
  });

  it("deve retornar erro se createUsuario lançar exceção", async () => {
    const userService = require("../../user/user.service");
    const spy = jest
      .spyOn(userService, "createUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await request(app).post("/auth/signup").send(anotherUserMock);
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);

    spy.mockRestore();
  });

  // ============================
  // TESTES DE LOGIN
  // ============================
  it("deve logar um usuário existente no /login", async () => {
    (compare as jest.Mock).mockResolvedValue(true);
    const res = await request(app).post("/auth/login").send({
      username: mockUsers[0].username,
      password: mockUsers[0].password,
    });
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.text).toContain("OK");
  });

  it("não deve logar com senha incorreta", async () => {
    (compare as jest.Mock).mockResolvedValue(false);
    const res = await request(app).post("/auth/login").send({
      username: mockUsers[0].username,
      password: "wrongpass",
    });
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
  });

  it("não deve logar se usuário não existe", async () => {
    (compare as jest.Mock).mockResolvedValue(false);
    const res = await request(app).post("/auth/login").send({
      username: "usuario-inexistente",
      password: mockUsers[0].password,
    });
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
  });

  // ============================
  // TESTES DE /ME
  // ============================
  it("deve retornar os dados do usuário autenticado no /me", async () => {
    await loginUser(mockUsers[0].username, mockUsers[0].password);
    const res = await agent.get("/auth/me");
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body.username).toBe(mockUsers[0].username);
  });

  it("não deve permitir acesso a /me sem autenticação", async () => {
    const unauthAgent = request.agent(app);
    const res = await unauthAgent.get("/auth/me");

    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);

    // forçar parse do texto para JSON (garante que funciona)
    let body;
    try {
      body = JSON.parse(res.text);
    } catch {
      body = { message: res.text };
    }

    expect(body.message).toBe("Unauthorized");
  });

  it("deve retornar 404 se usuário autenticado não for encontrado", async () => {
    const userService = require("../../user/user.service");
    jest.spyOn(userService, "getUsuario").mockResolvedValueOnce(null);

    await loginUser(mockUsers[0].username, mockUsers[0].password);
    const res = await agent.get("/auth/me");
    expect(res.status).toBe(StatusCodes.NOT_FOUND);
    expect(res.body.message).toBe("Usuário não encontrado");
  });

  // ============================
  // TESTES DE LOGOUT
  // ============================
  it("deve deslogar no /logout", async () => {
    await loginUser(mockUsers[0].username, mockUsers[0].password);
    const res = await agent.post("/auth/logout");
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.text).toContain("OK");
  });

  it("não deve deslogar se não houver sessão", async () => {
    const res = await request(app).post("/auth/logout"); // sem login
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(res.text).toContain("Unauthorized");
  });

  it("deve retornar erro se destroy falhar no logout", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const testApp = express();
    testApp.use(express.json());
    testApp.use(
      session({
        secret: "test-secret",
        resave: false,
        saveUninitialized: true,
      })
    );

    testApp.use("/auth/logout", (req, res, next) => {
      if (req.session) req.session.destroy = (cb: any) => cb(new Error("fail"));
      next();
    });

    testApp.use("/auth", authRouter);

    const testAgent = request.agent(testApp);
    await testAgent.post("/auth/login").send({
      username: mockUsers[0].username,
      password: mockUsers[0].password,
    });

    const res = await testAgent.post("/auth/logout");
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });
});

// ============================
// TESTES DE DefaultError
// ============================
import { Prisma } from "@prisma/client";

describe("DefaultError", () => {
  let mockRes: any;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  it("deve retornar 400 para PrismaClientValidationError", () => {
    const err = new Prisma.PrismaClientValidationError("Erro de validação", {
      clientVersion: "4.0.0",
    });
    DefaultError(mockRes, err);
    expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Validation Error",
      message: "The data provided is invalid. ",
    });
  });

  it("deve retornar 400 para PrismaClientKnownRequestError", () => {
    const err = new Prisma.PrismaClientKnownRequestError("Erro de banco", {
      code: "P2002",
      clientVersion: "4.0.0",
    });
    DefaultError(mockRes, err);
    expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Database Error",
      message: "Erro de banco",
    });
  });

  it("deve retornar 500 para erro genérico", () => {
    const err = new Error("Erro genérico");
    DefaultError(mockRes, err);
    expect(mockRes.status).toHaveBeenCalledWith(
      StatusCodes.INTERNAL_SERVER_ERROR
    );
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Internal Server Error",
      message: "Erro genérico",
    });
  });
});
