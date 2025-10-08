import request from "supertest";
import express, { Request, Response, NextFunction } from "express";
import router from "../dispositivo.router";
import * as controller from "../dispositivo.controller";

// mocka o middleware de validação para não precisar testar schema aqui
jest.mock("../../../middlewares/validate", () =>
  jest.fn(() => (req: Request, res: Response, next: NextFunction) => next())
);

// mocka o controller inteiro
jest.mock("../dispositivo.controller", () => ({
  __esModule: true,
  default: {
    index: jest.fn((req, res) => res.status(200).json([{ id: "1" }])),
    create: jest.fn((req, res) =>
      res.status(201).json({ id: "1", ...req.body })
    ),
    createMany: jest.fn((req, res) => res.status(201).json(req.body)),
    read: jest.fn((req, res) => res.status(200).json({ id: req.params.id })),
    update: jest.fn((req, res) =>
      res.status(200).json({ id: req.params.id, ...req.body })
    ),
    remove: jest.fn((req, res) => res.status(204).send()),
    pesquisa: jest.fn((req, res) => res.status(200).json([{ id: "99" }])),
  },
}));

const app = express();
app.use(express.json());
app.use("/dispositivos", router);

describe("Dispositivo Router", () => {
  it("POST /dispositivos/pesquisar chama controller.pesquisa", async () => {
    const response = await request(app)
      .post("/dispositivos/pesquisar")
      .send({ caracteristicas: [{ tipo: "RAM", descricao: "8GB" }] });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: "99" }]);
    expect(controller.default.pesquisa).toHaveBeenCalled();
  });

  it("GET /dispositivos chama controller.index", async () => {
    const response = await request(app).get("/dispositivos");
    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: "1" }]);
    expect(controller.default.index).toHaveBeenCalled();
  });

  it("POST /dispositivos chama controller.create", async () => {
    const body = { fabricante: "Samsung", modelo: "S20", caracteristicas: [] };
    const response = await request(app).post("/dispositivos").send(body);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(body);
    expect(controller.default.create).toHaveBeenCalled();
  });

  it("POST /dispositivos/batch chama controller.createMany", async () => {
    const body = [
      { fabricante: "LG", modelo: "K10", caracteristicas: [] },
      { fabricante: "Sony", modelo: "XZ2", caracteristicas: [] },
    ];
    const response = await request(app).post("/dispositivos/batch").send(body);
    expect(response.status).toBe(201);
    expect(response.body).toEqual(body);
    expect(controller.default.createMany).toHaveBeenCalled();
  });

  it("GET /dispositivos/:id chama controller.read", async () => {
    const response = await request(app).get("/dispositivos/123");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: "123" });
    expect(controller.default.read).toHaveBeenCalled();
  });

  it("PUT /dispositivos/:id chama controller.update", async () => {
    const body = { fabricante: "Motorola" };
    const response = await request(app).put("/dispositivos/321").send(body);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: "321", fabricante: "Motorola" });
    expect(controller.default.update).toHaveBeenCalled();
  });

  it("DELETE /dispositivos/:id chama controller.remove", async () => {
    const response = await request(app).delete("/dispositivos/321");
    expect(response.status).toBe(204);
    expect(controller.default.remove).toHaveBeenCalled();
  });
});
