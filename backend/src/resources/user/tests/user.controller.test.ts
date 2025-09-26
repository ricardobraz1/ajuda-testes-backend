import request from "supertest";
import express from "express";
import session from "express-session";
import userRouter from "../user.router";
import { mockUsers, newUserMock } from "../../../tests/mocks/usuarios";
import { compare } from "bcryptjs";

// Mock do PrismaClient
jest.mock("@prisma/client", () => {
  const actual = jest.requireActual("@prisma/client");
  return {
    ...actual,
    PrismaClient: jest.fn().mockImplementation(() => ({
      usuario: {
        findFirst: jest.fn(({ where }: any) => {
          return (
            mockUsers.find(
              (u) =>
                u.username === where.username || u.idUsuario === where.idUsuario
            ) || null
          );
        }),
        findUnique: jest.fn(({ where }: any) => {
          return mockUsers.find((u) => u.idUsuario === where.idUsuario) || null;
        }),
        findMany: jest.fn(() => mockUsers),
        create: jest.fn(({ data }: any) => {
          const novoUsuario = { ...data, idUsuario: "novo-id" };
          mockUsers.push(novoUsuario as any);
          return novoUsuario;
        }),
        update: jest.fn(({ where, data }: any) => {
          const idx = mockUsers.findIndex(
            (u) => u.idUsuario === where.idUsuario
          );
          if (idx >= 0) {
            mockUsers[idx] = { ...mockUsers[idx], ...data };
            return mockUsers[idx];
          }
          return null;
        }),
        delete: jest.fn(({ where }: any) => {
          const idx = mockUsers.findIndex(
            (u) => u.idUsuario === where.idUsuario
          );
          if (idx >= 0) {
            mockUsers.splice(idx, 1);
            return {};
          }
          return null;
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

// Mock middlewares para autorizar todos os testes
jest.mock("../../../middlewares/isAuth.ts", () => ({
  isAuth: (req: any, res: any, next: any) => next(),
}));

jest.mock("../../../middlewares/canUpdateUser.ts", () => ({
  canUpdateUser: (req: any, res: any, next: any) => next(),
}));

jest.mock("../../../middlewares/isAdmin.ts", () => ({
  isAdmin: (req: any, res: any, next: any) => next(),
}));

describe("User Router", () => {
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
    app.use("/user", userRouter);
  });

  it("GET /user → retorna todos usuários", async () => {
    const res = await request(app).get("/user");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(mockUsers.length);
    expect(res.body[0].username).toBe(mockUsers[0].username);
  });

  it("POST /user → cria um novo usuário usando mock", async () => {
    const res = await request(app).post("/user").send(newUserMock);
    expect(res.status).toBe(201);
    expect(res.body.username).toBe(newUserMock.username);
  });

  it("GET /user/:id → retorna usuário específico do mock", async () => {
    const res = await request(app).get(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(200);
    expect(res.body.username).toBe(mockUsers[0].username);
  });

  it("PUT /user/:id → atualiza usuário usando mock", async () => {
    const updatedData = {
      username: mockUsers[0].username,
      nome: "Nome Alterado",
      email: mockUsers[0].email,
      celular: mockUsers[0].celular,
      tipo: mockUsers[0].tipo,
    };

    const res = await request(app)
      .put(`/user/${mockUsers[0].idUsuario}`)
      .send(updatedData);

    expect(res.status).toBe(200);
    expect(res.body.nome).toBe("Nome Alterado");
  });

  it("PATCH /user/:id → altera senha do usuário", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const res = await request(app)
      .patch(`/user/${mockUsers[0].idUsuario}`)
      .send({ oldPassword: "12345", newPassword: "54321" });

    expect(res.status).toBe(200);
  });

  it("DELETE /user/:id → remove usuário", async () => {
    const res = await request(app).delete(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(204);
  });
});
