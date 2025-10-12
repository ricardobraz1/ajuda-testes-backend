import { Request, Response } from "express";
import { Session, SessionData } from "express-session";
import dispositivoController from "../dispositivo.controller";
import * as service from "../dispositivo.service";
import { mockDispositivos, newDispositivoMock } from "../../../tests/mocks/dispositivos";

beforeAll(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "log").mockImplementation(() => {});
});


jest.mock("../dispositivo.service");

describe("Dispositivo Controller", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      session: {
        uid: "user123",
        userTypeId: "1",
      } as unknown as Session & SessionData, // ✅ tipagem correta
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
    };

    jest.clearAllMocks();
  });

  describe("index", () => {
    it("deve retornar lista de dispositivos", async () => {
      (service.getAllDispositivos as jest.Mock).mockResolvedValue(mockDispositivos);

      await dispositivoController.index(req as Request, res as Response);

      expect(service.getAllDispositivos).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos);
    });
  });

  describe("create", () => {
    it("deve criar novo dispositivo", async () => {
      (service.createDispositivo as jest.Mock).mockResolvedValue(mockDispositivos[0]);
      req.body = newDispositivoMock;

      await dispositivoController.create(req as Request, res as Response);

      expect(service.createDispositivo).toHaveBeenCalledWith(newDispositivoMock);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos[0]);
    });

    it("deve tratar erro ao criar dispositivo", async () => {
      (service.createDispositivo as jest.Mock).mockRejectedValue(new Error("erro"));
      req.body = newDispositivoMock;

      await dispositivoController.create(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe("read", () => {
    it("deve retornar dispositivo encontrado", async () => {
      req.params = { id: "a1b2c3" };
      (service.getDispositivoById as jest.Mock).mockResolvedValue(mockDispositivos[0]);

      await dispositivoController.read(req as Request, res as Response);

      expect(service.getDispositivoById).toHaveBeenCalledWith("a1b2c3");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos[0]);
    });

    it("deve retornar 404 se dispositivo não encontrado", async () => {
      req.params = { id: "x" };
      (service.getDispositivoById as jest.Mock).mockResolvedValue(null);

      await dispositivoController.read(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe("update", () => {
    it("deve atualizar dispositivo", async () => {
      req.params = { id: "a1b2c3" };
      req.body = { fabricante: "Samsung" };
      (service.updateDispositivo as jest.Mock).mockResolvedValue(mockDispositivos[0]);

      await dispositivoController.update(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos[0]);
    });

    it("deve retornar 404 se não encontrado", async () => {
      (service.updateDispositivo as jest.Mock).mockResolvedValue(null);

      await dispositivoController.update(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe("remove", () => {
    it("deve remover dispositivo com sucesso", async () => {
      req.params = { id: "a1b2c3" };
      (service.deleteDispositivo as jest.Mock).mockResolvedValue(true);

      await dispositivoController.remove(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(204);
    });

    it("deve retornar 404 se não encontrado", async () => {
      (service.deleteDispositivo as jest.Mock).mockResolvedValue(false);

      await dispositivoController.remove(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe("pesquisa", () => {
    it("deve retornar dispositivos correspondentes", async () => {
      req.body = { caracteristicas: [{ tipo: "ram", descricao: "8" }] };
      (service.findMatchingDispositivos as jest.Mock).mockResolvedValue(mockDispositivos);

      await dispositivoController.pesquisa(req as Request, res as Response);

      expect(service.findMatchingDispositivos).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos);
    });

    it("deve retornar 400 se caracteristicas ausentes", async () => {
      req.body = { caracteristicas: [] };

      await dispositivoController.pesquisa(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("deve retornar erro 500 em exceção", async () => {
      req.body = { caracteristicas: [{ tipo: "ram", descricao: "8" }] };
      (service.findMatchingDispositivos as jest.Mock).mockRejectedValue(new Error("falha"));

      await dispositivoController.pesquisa(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
