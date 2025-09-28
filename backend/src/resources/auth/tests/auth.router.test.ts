import request from "supertest";
import express from "express";
import session from "express-session";
import authRouter from "../auth.router";
import { mockUsers, newUserMockAuth } from "../../../tests/mocks/usuarios";
import { compare } from "bcryptjs";
import { StatusCodes } from "http-status-codes";

// Mock do PrismaClient
jest.mock("@prisma/client", () => {
  const actual = jest.requireActual("@prisma/client");
  return {
    ...actual,
    PrismaClient: jest.fn().mockImplementation(() => ({
      usuario: {
        findFirst: jest.fn(({ where }: any) => {
          // Mock suporta username, email e celular
          if (where.username) {
            return mockUsers.find((u) => u.username === where.username) || null;
          }
          if (where.email) {
            return mockUsers.find((u) => u.email === where.email) || null;
          }
          if (where.celular) {
            return mockUsers.find((u) => u.celular === where.celular) || null;
          }
          return null;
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
  });

  it("deve cadastrar um usuário no /signup", async () => {
    const res = await request(app).post("/auth/signup").send(newUserMockAuth);

    expect(res.status).toBe(StatusCodes.CREATED);
    expect(res.body.username).toBe(newUserMockAuth.username);
  }, 10000); // Timeout aumentado para 10s caso Prisma demore

  it("deve logar um usuário existente no /login", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const res = await request(app).post("/auth/login").send({
      username: mockUsers[0].username,
      password: mockUsers[0].password,
    });

    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body.message).toBe("Login realizado com sucesso");
    expect(res.body.user.username).toBe(mockUsers[0].username);
  });

  it("não deve logar com senha incorreta", async () => {
    (compare as jest.Mock).mockResolvedValue(false);

    const res = await request(app).post("/auth/login").send({
      username: mockUsers[0].username,
      password: "wrongpass",
    });

    expect(res.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(res.body.message).toBe("Credenciais inválidas");
  });

  it("deve deslogar no /logout", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const agent = request.agent(app);

    // login primeiro para criar sessão
    await agent.post("/auth/login").send({
      username: mockUsers[0].username,
      password: mockUsers[0].password,
    });

    // agora logout com a mesma sessão
    const res = await agent.post("/auth/logout");

    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body.message).toBe("Logout realizado com sucesso");
  });
});
