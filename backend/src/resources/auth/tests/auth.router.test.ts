import request from "supertest";
import express from "express";
import session from "express-session";
import authRouter from "../auth.router";
import { mockUsers, newUserMock } from "../../../tests/mocks/usuarios";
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
    const res = await request(app).post("/auth/signup").send(newUserMock);

    expect(res.status).toBe(StatusCodes.CREATED);
    expect(res.body.username).toBe(newUserMock.username);
  });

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
    expect(res.text).toContain("OK");
  });
});
