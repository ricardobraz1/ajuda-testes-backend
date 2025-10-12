import express from "express";
import session from "express-session";
import request from "supertest";
import { Prisma } from "@prisma/client";
import { StatusCodes } from "http-status-codes";

import authRouter from "../auth.router";
import { DefaultError } from "../../error/erros";
import { mockUsers, newUserMockAuth } from "../../../tests/mocks/usuarios";

const issueEmailVerificationTokenMock = jest.fn();
const verifyEmailTokenMock = jest.fn();
const sendGmailEmailMock = jest.fn();
const isGmailConfiguredMock = jest.fn().mockReturnValue(true);
const isGoogleClientConfiguredMock = jest.fn().mockReturnValue(true);
const hasRefreshTokenMock = jest.fn().mockReturnValue(true);
const getOAuthClientMock = jest.fn((...args: unknown[]) => {
  void args;
  return {
    generateAuthUrl: jest.fn().mockReturnValue("http://localhost/google-auth"),
    setCredentials: jest.fn(),
    getAccessToken: jest
      .fn()
      .mockResolvedValue({ token: "mock-access-token" }),
  };
});

jest.mock("../../../utils/gmailClient", () => ({
  sendGmailEmail: (...args: unknown[]) => sendGmailEmailMock(...args),
  isGmailConfigured: () => isGmailConfiguredMock(),
  isGoogleClientConfigured: () => isGoogleClientConfiguredMock(),
  hasRefreshToken: () => hasRefreshTokenMock(),
  getOAuthClient: (...args: unknown[]) => getOAuthClientMock(...args),
}));


// Mock do user.service
jest.mock("../../user/user.service", () => ({
  getUsuario: jest.fn(
    (idUsuario: string) =>
      mockUsers.find((u) => u.idUsuario === idUsuario) || null
  ),
  getUsuarioByUserName: jest.fn(
    (username: string) => mockUsers.find((u) => u.username === username) || null
  ),
  getUsuarioByEmail: jest.fn(
    (email: string) => mockUsers.find((u) => u.email === email) || null
  ),
  getUsuarioByCelular: jest.fn(
    (celular: string) => mockUsers.find((u) => u.celular === celular) || null
  ),
  createUsuario: jest.fn((data) => {
    const newUser = {
      ...data,
      idUsuario: "novo-id",
      emailVerificado: false,
      verificadoEm: null,
      createdAt: new Date(),
    };
    mockUsers.push(newUser as any);
    return newUser;
  }),
}));

// Mock auth.service
jest.mock("../auth.service", () => ({
  CheckCredentials: jest.fn((data) => {
    const user = mockUsers.find((u) => u.username === data.username);
    if (!user) return null;
    if (data.password === user.password) return user;
    return null;
  }),
}));

jest.mock("../emailVerification.service", () => ({
  issueEmailVerificationToken: (...args: unknown[]) =>
    issueEmailVerificationTokenMock(...args),
  verifyEmailToken: (...args: unknown[]) =>
    verifyEmailTokenMock(...args),
}));

describe("Auth Controller", () => {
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

  beforeEach(() => {
    issueEmailVerificationTokenMock.mockResolvedValue({
      token: "token-mock",
      verificationUrl:
        "http://localhost:3000/verify-email?token=token-mock",
      expiresAt: new Date(Date.now() + 3600000),
      emailSent: true,
    });
    verifyEmailTokenMock.mockReset();
    sendGmailEmailMock.mockReset();
    sendGmailEmailMock.mockResolvedValue("message-id");
    isGmailConfiguredMock.mockReset();
    isGmailConfiguredMock.mockReturnValue(true);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const loginUser = async (username: string, password: string) => {
    await agent.post("/auth/login").send({ username, password });
  };

  // ============================
  // TESTES DE SIGNUP
  // ============================
  it("deve cadastrar um usuário no /signup", async () => {
    const res = await agent.post("/auth/signup").send(newUserMockAuth);
    expect(res.status).toBe(StatusCodes.CREATED);
    expect(res.body).toHaveProperty(
      "message",
      "Cadastro realizado com sucesso. Verifique seu e-mail para ativar a conta."
    );
    expect(res.body.user.username).toBe(newUserMockAuth.username);
    expect(issueEmailVerificationTokenMock).toHaveBeenCalledWith(
      expect.objectContaining({
        idUsuario: "novo-id",
        email: newUserMockAuth.email,
      })
    );
    expect(res.body.verification).toBeDefined();
    expect(res.body.verification.verificationUrl).toContain("token-mock");
  });

  it("não deve cadastrar se usuário já existe", async () => {
    const res = await agent
      .post("/auth/signup")
      .send({ ...newUserMockAuth, username: mockUsers[0].username });
    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body).toHaveProperty("message");
  });

  it("deve retornar 500 se createUsuario lançar exceção", async () => {
    const userService = require("../../user/user.service");

    jest.spyOn(userService, "getUsuarioByUserName").mockResolvedValueOnce(null);
    jest.spyOn(userService, "getUsuarioByEmail").mockResolvedValueOnce(null);
    jest.spyOn(userService, "getUsuarioByCelular").mockResolvedValueOnce(null);

    const spy = jest
      .spyOn(userService, "createUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await agent.post("/auth/signup").send({
      username: "usuario_excecao",
      nome: "Teste Excecao",
      nascimento: "1990-01-01",
      email: "excecao@teste.com",
      celular: "5592999999999",
      password: "Abc1323@!",
    });

    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(res.body).toHaveProperty("message");

    spy.mockRestore();
  });

  // ============================
  // TESTES DE LOGIN
  // ============================
  it("deve logar um usuário existente no /login", async () => {
    const res = await agent.post("/auth/login").send({
      username: mockUsers[0].username,
      password: mockUsers[0].password,
    });
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body).toHaveProperty("message", "Login realizado com sucesso");
    expect(res.body.user.username).toBe(mockUsers[0].username);
  });

  it("não deve logar com senha incorreta", async () => {
    const res = await agent.post("/auth/login").send({
      username: mockUsers[0].username,
      password: "senhaerrada",
    });
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(res.body).toHaveProperty("message", "Credenciais inválidas");
  });

  it("não deve logar se usuário não existe", async () => {
    const res = await agent.post("/auth/login").send({
      username: "usuario_inexistente",
      password: "qualquer",
    });
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(res.body).toHaveProperty("message", "Credenciais inválidas");
  });

  it("não deve logar se o e-mail não estiver verificado", async () => {
    const res = await agent.post("/auth/login").send({
      username: mockUsers[1].username,
      password: mockUsers[1].password,
    });
    expect(res.status).toBe(StatusCodes.FORBIDDEN);
    expect(res.body).toHaveProperty(
      "message",
      "E-mail não verificado. Verifique sua caixa de entrada ou solicite um novo link."
    );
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
    expect(res.body).toHaveProperty("message");
  });

  it("deve retornar 404 se usuário autenticado não for encontrado", async () => {
    const userService = require("../../user/user.service");
    jest.spyOn(userService, "getUsuario").mockResolvedValueOnce(null);

    await loginUser(mockUsers[0].username, mockUsers[0].password);
    const res = await agent.get("/auth/me");
    expect(res.status).toBe(StatusCodes.NOT_FOUND);
    expect(res.body).toHaveProperty("message", "Usuário não encontrado");
  });

  // ============================
  // TESTES DE LOGOUT
  // ============================
  it("deve deslogar no /logout", async () => {
    await loginUser(mockUsers[0].username, mockUsers[0].password);
    const res = await agent.post("/auth/logout");
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body).toHaveProperty("message", "Logout realizado com sucesso");
  });

  it("não deve deslogar se não houver sessão", async () => {
    const unauthAgent = request.agent(app);
    const res = await unauthAgent.post("/auth/logout");
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(res.body).toHaveProperty("message");
  });

  it("deve retornar erro se destroy falhar no logout", async () => {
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
    expect(res.body).toHaveProperty("message");
  });

  // ============================
  // TESTES DE VERIFICAÇÃO DE E-MAIL
  // ============================
  it("deve verificar e-mail com token válido", async () => {
    verifyEmailTokenMock.mockResolvedValueOnce({ status: "success" });
    const res = await agent
      .get("/auth/verify-email")
      .query({ token: "token-valido" });
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body).toMatchObject({
      status: "success",
      message: "E-mail verificado com sucesso.",
    });
  });

  it("deve indicar token inválido", async () => {
    verifyEmailTokenMock.mockResolvedValueOnce({ status: "invalid" });
    const res = await agent
      .get("/auth/verify-email")
      .query({ token: "token-invalido" });
    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body).toMatchObject({
      status: "invalid",
      message: "Token de verificação inválido ou já utilizado.",
    });
  });

  it("deve indicar token expirado", async () => {
    verifyEmailTokenMock.mockResolvedValueOnce({ status: "expired" });
    const res = await agent
      .get("/auth/verify-email")
      .query({ token: "token-expirado" });
    expect(res.status).toBe(StatusCodes.GONE);
    expect(res.body).toMatchObject({
      status: "expired",
      message: "O link de verificação expirou. Solicite um novo e-mail.",
    });
  });

  it("deve informar quando o e-mail já está verificado", async () => {
    verifyEmailTokenMock.mockResolvedValueOnce({
      status: "already-verified",
    });
    const res = await agent
      .get("/auth/verify-email")
      .query({ token: "token-usado" });
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body).toMatchObject({
      status: "already-verified",
      message: "E-mail já verificado anteriormente.",
    });
  });

  it("deve retornar erro quando token não é informado", async () => {
    const res = await agent.get("/auth/verify-email");
    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body).toMatchObject({
      status: "invalid",
      message: "Token de verificação inválido.",
    });
  });
});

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
