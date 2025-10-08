import request from "supertest";
import express from "express";
import session from "express-session";
import {
  anotherUserMock,
  mockUsers,
  newUserMock,
} from "../../../tests/mocks/usuarios";
import { compare } from "bcryptjs";
import { StatusCodes } from "http-status-codes";

// ------------------------
// MOCKS DE MIDDLEWARES
// ------------------------
jest.mock(
  "../../../middlewares/validate.ts",
  () => () => (req: any, res: any, next: any) => next()
);
jest.mock("../../../middlewares/isAuth.ts", () => ({
  isAuth: (req: any, res: any, next: any) => next(),
}));
jest.mock("../../../middlewares/canUpdateUser.ts", () => ({
  canUpdateUser: (req: any, res: any, next: any) => next(),
}));

jest.mock("../../../middlewares/hasRole.ts", () => ({
  hasRole: (roles: string[]) => (req: any, res: any, next: any) => next(),
}));

// ------------------------
// MOCK DO PRISMA CLIENT
// ------------------------
jest.mock("@prisma/client", () => {
  const actual = jest.requireActual("@prisma/client");
  return {
    ...actual,
    PrismaClient: jest.fn().mockImplementation(() => ({
      usuario: {
        findFirst: jest.fn(({ where }: any) => {
          // só retorna se realmente encontrar alguém, senão null
          return (
            mockUsers.find(
              (u) =>
                (where.username && u.username === where.username) ||
                (where.email && u.email === where.email) ||
                (where.celular && u.celular === where.celular) ||
                (where.idUsuario && u.idUsuario === where.idUsuario)
            ) || null
          );
        }),
        findUnique: jest.fn(({ where }: any) => {
          return (
            mockUsers.find(
              (u) =>
                u.idUsuario === where.idUsuario ||
                u.username === where.username ||
                u.email === where.email ||
                u.celular === where.celular
            ) || null
          );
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

// ------------------------
// MOCK BCRYPT
// ------------------------
jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
  hash: jest.fn((pwd: string) => `hashed-${pwd}`),
  genSalt: jest.fn(() => "salt"),
}));

// ------------------------
// IMPORT DO ROUTER APÓS MOCKS
// ------------------------
import userRouter from "../user.router";

// ------------------------
// TESTES
// ------------------------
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

  // ---------------------------
  // Fluxos principais (felizes)
  // ---------------------------
  it("GET /user → retorna todos usuários", async () => {
    const res = await request(app).get("/user");
    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body).toHaveLength(mockUsers.length);
    expect(res.body[0].username).toBe(mockUsers[0].username);
  });

  it("POST /user → cria um novo usuário usando mock", async () => {
    const res = await request(app).post("/user").send(newUserMock);
    expect(res.status).toBe(StatusCodes.CREATED);
    expect(res.body.username).toBe(newUserMock.username);
  });

  it("GET /user/:id → retorna usuário específico do mock", async () => {
    const res = await request(app).get(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(StatusCodes.OK);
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

    expect(res.status).toBe(StatusCodes.OK);
    expect(res.body.nome).toBe("Nome Alterado");
  });

  it("PATCH /user/:id → altera senha do usuário", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const res = await request(app)
      .patch(`/user/${mockUsers[0].idUsuario}`)
      .send({ oldPassword: "12345Ab@", newPassword: "54321Ab@" });

    expect(res.status).toBe(StatusCodes.OK);
  });

  it("DELETE /user/:id → remove usuário", async () => {
    const res = await request(app).delete(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(StatusCodes.NO_CONTENT);
  });

  // ---------------------------
  // Fluxos de erro / exceções
  // ---------------------------
  it("GET /user → deve retornar 500 se getUsuarios lançar erro", async () => {
    jest
      .spyOn(require("../../user/user.service"), "getUsuarios")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await request(app).get("/user");
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });

  it("POST /user → deve retornar 400 se username existir", async () => {
    const res = await request(app)
      .post("/user")
      .send({ ...newUserMock, username: mockUsers[0].username });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("username");
  });

  it("POST /user → deve retornar 400 se email existir", async () => {
    const res = await request(app)
      .post("/user")
      .send({
        ...newUserMock,
        username: "novo-username-unico",
        email: mockUsers[0].email,
      });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("email");
  });

  it("POST /user → deve retornar 400 se celular existir", async () => {
    const res = await request(app)
      .post("/user")
      .send({
        ...newUserMock,
        username: "username-unico",
        email: "email-unico@teste.com",
        celular: mockUsers[0].celular,
      });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("celular");
  });

  it("POST /user → deve retornar 500 se createUsuario lançar erro", async () => {
    jest
      .spyOn(require("../../user/user.service"), "createUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await request(app).post("/user").send(anotherUserMock);
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });

  it("GET /user/:id → deve retornar 404 se usuário não for encontrado", async () => {
    const res = await request(app).get("/user/nao-existe");
    expect(res.status).toBe(StatusCodes.NOT_FOUND);
  });

  it("PUT /user/:id → deve retornar 400 se username existir em outro usuário", async () => {
    const res = await request(app)
      .put(`/user/${mockUsers[1].idUsuario}`)
      .send({ ...mockUsers[1], username: mockUsers[0].username });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("username");
  });

  it("PUT /user/:id → deve retornar 400 se email existir em outro usuário", async () => {
    const res = await request(app)
      .put(`/user/${mockUsers[1].idUsuario}`)
      .send({ ...mockUsers[1], email: mockUsers[0].email });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("email");
  });

  it("PUT /user/:id → deve retornar 400 se celular existir em outro usuário", async () => {
    const res = await request(app)
      .put(`/user/${mockUsers[1].idUsuario}`)
      .send({ ...mockUsers[1], celular: mockUsers[0].celular });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
    expect(res.body.field).toBe("celular");
  });

  it("PUT /user/:id → deve retornar 404 se usuário não for encontrado", async () => {
    const updatedData = {
      username: "nao-existe1",
      nome: "Teste",
      email: "teste1@teste.com",
      celular: "5592459999999",
      tipo: "1",
    };

    const res = await request(app).put("/user/nao-existe").send(updatedData);
    expect(res.status).toBe(StatusCodes.NOT_FOUND);
  });

  it("PUT /user/:id → deve retornar 404 se updateUsuario retornar null", async () => {
    jest
      .spyOn(require("../../user/user.service"), "updateUsuario")
      .mockResolvedValueOnce(null);

    const res = await request(app)
      .put(`/user/${mockUsers[0].idUsuario}`)
      .send({ ...mockUsers[0], nome: "Qualquer Nome" });

    expect(res.status).toBe(StatusCodes.NOT_FOUND);
  });

  it("PUT /user/:id → deve retornar 500 se updateUsuario lançar erro", async () => {
    jest
      .spyOn(require("../../user/user.service"), "updateUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const updatedData = {
      username: mockUsers[0].username,
      nome: "Teste Erro",
      email: mockUsers[0].email,
      celular: mockUsers[0].celular,
      tipo: mockUsers[0].tipo,
    };

    const res = await request(app)
      .put(`/user/${mockUsers[0].idUsuario}`)
      .send(updatedData);
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });

  it("DELETE /user/:id → deve retornar 404 se usuário não for encontrado", async () => {
    const res = await request(app).delete("/user/nao-existe");
    expect(res.status).toBe(StatusCodes.NOT_FOUND);
  });

  it("DELETE /user/:id → deve retornar 500 se deleteUsuario lançar erro", async () => {
    jest
      .spyOn(require("../../user/user.service"), "deleteUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await request(app).delete(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });

  it("PATCH /user/:id → deve retornar 400 se senha incorreta", async () => {
    (compare as jest.Mock).mockResolvedValue(false);

    const res = await request(app)
      .patch(`/user/${mockUsers[0].idUsuario}`)
      .send({ oldPassword: "errada", newPassword: "nova123Ab@" });

    expect(res.status).toBe(StatusCodes.BAD_REQUEST);
  });

  it("PATCH /user/:id → deve retornar 500 se changePasswordUsuario lançar erro", async () => {
    jest
      .spyOn(require("../../user/user.service"), "changePasswordUsuario")
      .mockRejectedValueOnce(new Error("fail"));

    const res = await request(app)
      .patch(`/user/${mockUsers[0].idUsuario}`)
      .send({ oldPassword: "12345Ab@", newPassword: "nova123Ab@" });
    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
  });
});
