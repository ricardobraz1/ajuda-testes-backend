import request from "supertest";
import express, { Request, Response } from "express";
import session from "express-session";
import userRouter from "../user.router";
import { mockUsers, newUserMock } from "../../../tests/mocks/usuarios";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

// Mock dos controllers usando os dados do mockUsers
jest.mock("../user.controller", () => ({
  index: jest.fn((req: Request, res: Response) =>
    res
      .status(StatusCodes.OK)
      .json(require("../../../tests/mocks/usuarios").mockUsers)
  ),
  create: jest.fn((req: Request, res: Response) => {
    const mockUsers = require("../../../tests/mocks/usuarios").mockUsers;
    const novoUsuario = { ...req.body, idUsuario: "novo-id" };
    mockUsers.push(novoUsuario);
    return res.status(StatusCodes.CREATED).json(novoUsuario);
  }),
  read: jest.fn((req: Request, res: Response) =>
    res
      .status(StatusCodes.OK)
      .json(require("../../../tests/mocks/usuarios").mockUsers[0])
  ),
  update: jest.fn((req: Request, res: Response) =>
    res.status(StatusCodes.OK).json({
      ...req.body,
      idUsuario: req.params.id,
      nascimento: new Date("2000-01-01"),
    })
  ),
  changePassword: jest.fn((req: Request, res: Response) =>
    res.status(StatusCodes.OK).send("Senha alterada")
  ),
  remove: jest.fn((req: Request, res: Response) =>
    res.status(StatusCodes.OK).send("Usuário removido")
  ),
}));

// Mock middlewares
jest.mock("../../../middlewares/isAuth.ts", () => ({
  isAuth: (req: Request, res: Response, next: Function) => next(),
}));
jest.mock("../../../middlewares/isAdmin", () => ({
  isAdmin: (req: Request, res: Response, next: Function) => next(),
}));
jest.mock("../../../middlewares/canUpdateUser", () => ({
  canUpdateUser: (req: Request, res: Response, next: Function) => next(),
}));
jest.mock("../../../middlewares/validate", () => ({
  __esModule: true,
  default: (schema: any) => (req: Request, res: Response, next: Function) =>
    next(),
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

    const expectedUsers = mockUsers.map((u) => ({
      ...u,
      nascimento: u.nascimento.toISOString(),
    }));

    expect(res.body).toEqual(expectedUsers);
  });

  it("POST /user → cria um novo usuário usando mock", async () => {
    const res = await request(app).post("/user").send(newUserMock);
    expect(res.status).toBe(201);
    expect(res.body.username).toBe(newUserMock.username);
  });

  it("GET /user/:id → retorna usuário específico do mock", async () => {
    const res = await request(app).get(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ...mockUsers[0],
      nascimento: mockUsers[0].nascimento.toISOString(),
    });
  });

  it("PUT /user/:id → atualiza usuário usando mock", async () => {
    const updatedData = { ...mockUsers[0], nome: "Nome Alterado" };
    const res = await request(app)
      .put(`/user/${mockUsers[0].idUsuario}`)
      .send(updatedData);
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe("Nome Alterado");
  });

  it("PATCH /user/:id → altera senha", async () => {
    const res = await request(app)
      .patch(`/user/${mockUsers[0].idUsuario}`)
      .send({ oldPassword: "12345", newPassword: "67890" });
    expect(res.status).toBe(200);
    expect(res.text).toContain("Senha alterada");
  });

  it("DELETE /user/:id → remove usuário", async () => {
    const res = await request(app).delete(`/user/${mockUsers[0].idUsuario}`);
    expect(res.status).toBe(200);
    expect(res.text).toContain("Usuário removido");
  });
});
