import { Request, Response } from "express";
import controller from "../dispositivo.controller";
import * as service from "../dispositivo.service";
import { StatusCodes } from "http-status-codes";

jest.mock("../dispositivo.service");

describe("DispositivoController", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
    };
    jest.clearAllMocks();
  });

  // -------------------------------
  // INDEX
  // -------------------------------
  describe("index", () => {
    it("deve retornar lista de dispositivos com status 200", async () => {
      const mockDispositivos = [{ id: "1", fabricante: "LG", modelo: "K10" }];
      (service.getAllDispositivos as jest.Mock).mockResolvedValue(
        mockDispositivos
      );

      await controller.index(req as Request, res as Response);

      expect(service.getAllDispositivos).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos);
    });

    it("deve retornar 500 em caso de erro", async () => {
      (service.getAllDispositivos as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.index(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal Server Error",
      });
    });
  });

  // -------------------------------
  // CREATE
  // -------------------------------
  describe("create", () => {
    it("deve criar um dispositivo e retornar 201", async () => {
      req.body = { fabricante: "Samsung", modelo: "S20", caracteristicas: [] };
      const mockDispositivo = { id: "1", ...req.body };
      (service.createDispositivo as jest.Mock).mockResolvedValue(
        mockDispositivo
      );

      await controller.create(req as Request, res as Response);

      expect(service.createDispositivo).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(res.json).toHaveBeenCalledWith(mockDispositivo);
    });

    it("deve lidar com erro no service e chamar createDispositivoError", async () => {
      req.body = { fabricante: "Samsung", modelo: "S20", caracteristicas: [] };
      (service.createDispositivo as jest.Mock).mockRejectedValue(
        new Error("Erro inesperado")
      );

      // espiamos console.error só para não poluir saída
      jest.spyOn(console, "error").mockImplementation(() => {});

      await controller.create(req as Request, res as Response);

      expect(console.error).toHaveBeenCalled();
    });
  });

  // -------------------------------
  // READ
  // -------------------------------
  describe("read", () => {
    it("deve retornar dispositivo existente com status 200", async () => {
      req.params = { id: "1" };
      const mockDispositivo = {
        id: "1",
        fabricante: "Apple",
        modelo: "iPhone 14",
      };
      (service.getDispositivoById as jest.Mock).mockResolvedValue(
        mockDispositivo
      );

      await controller.read(req as Request, res as Response);

      expect(service.getDispositivoById).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(res.json).toHaveBeenCalledWith(mockDispositivo);
    });

    it("deve retornar 404 se dispositivo não encontrado", async () => {
      req.params = { id: "1" };
      (service.getDispositivoById as jest.Mock).mockResolvedValue(null);

      await controller.read(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(res.json).toHaveBeenCalledWith({
        message: "Dispositivo não encontrado",
      });
    });

    it("deve retornar 500 em caso de erro", async () => {
      req.params = { id: "1" };
      (service.getDispositivoById as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.read(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal Server Error",
      });
    });
  });

  // -------------------------------
  // UPDATE
  // -------------------------------
  describe("update", () => {
    it("deve atualizar dispositivo e retornar 200", async () => {
      req.params = { id: "1" };
      req.body = { fabricante: "Motorola" };
      const mockUpdated = { id: "1", fabricante: "Motorola", modelo: "Edge" };

      (service.updateDispositivo as jest.Mock).mockResolvedValue(mockUpdated);

      await controller.update(req as Request, res as Response);

      expect(service.updateDispositivo).toHaveBeenCalledWith("1", req.body);
      expect(res.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(res.json).toHaveBeenCalledWith(mockUpdated);
    });

    it("deve retornar 404 se dispositivo não existir", async () => {
      req.params = { id: "1" };
      req.body = { fabricante: "Motorola" };
      (service.updateDispositivo as jest.Mock).mockResolvedValue(null);

      await controller.update(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(res.json).toHaveBeenCalledWith({
        message: "Dispositivo não encontrado para atualização",
      });
    });

    it("deve retornar 500 em caso de erro", async () => {
      req.params = { id: "1" };
      req.body = { fabricante: "Motorola" };
      (service.updateDispositivo as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.update(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal Server Error",
      });
    });
  });

  // -------------------------------
  // REMOVE
  // -------------------------------
  describe("remove", () => {
    it("deve deletar dispositivo e retornar 204", async () => {
      req.params = { id: "1" };
      (service.deleteDispositivo as jest.Mock).mockResolvedValue(true);

      await controller.remove(req as Request, res as Response);

      expect(service.deleteDispositivo).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NO_CONTENT);
      expect(res.send).toHaveBeenCalled();
    });

    it("deve retornar 404 se não existir dispositivo", async () => {
      req.params = { id: "1" };
      (service.deleteDispositivo as jest.Mock).mockResolvedValue(false);

      await controller.remove(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(res.json).toHaveBeenCalledWith({
        message: "Dispositivo não encontrado para exclusão",
      });
    });

    it("deve retornar 500 em caso de erro", async () => {
      req.params = { id: "1" };
      (service.deleteDispositivo as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.remove(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal Server Error",
      });
    });
  });

  // -------------------------------
  // PESQUISA
  // -------------------------------
  describe("pesquisa", () => {
    it("deve retornar dispositivos correspondentes com status 200", async () => {
      req.body = {
        caracteristicas: [{ tipo: "RAM", descricao: "12GB" }],
      };
      const mockResult = [{ id: "1", fabricante: "Xiaomi", modelo: "Note 12" }];
      (service.findMatchingDispositivos as jest.Mock).mockResolvedValue(
        mockResult
      );

      await controller.pesquisa(req as Request, res as Response);

      expect(service.findMatchingDispositivos).toHaveBeenCalledWith(
        req.body.caracteristicas
      );
      expect(res.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it("deve retornar mensagem quando nenhum dispositivo encontrado", async () => {
      req.body = { caracteristicas: [{ tipo: "RAM", descricao: "4GB" }] };
      (service.findMatchingDispositivos as jest.Mock).mockResolvedValue([]);

      await controller.pesquisa(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Nenhum dispositivo encontrado com as características solicitadas.",
      });
    });

    it("deve retornar 500 em caso de erro", async () => {
      req.body = { caracteristicas: [{ tipo: "RAM", descricao: "4GB" }] };
      (service.findMatchingDispositivos as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.pesquisa(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro inesperado durante a pesquisa.",
      });
    });
  });

  // -------------------------------
  // CREATE MANY
  // -------------------------------
  describe("createMany", () => {
    it("deve criar vários dispositivos e retornar 201", async () => {
      req.body = [
        { fabricante: "LG", modelo: "G8", caracteristicas: [] },
        { fabricante: "Sony", modelo: "XZ2", caracteristicas: [] },
      ];
      const mockDispositivos = (req.body as any[]).map(
        (
          d: { fabricante: string; modelo: string; caracteristicas: any[] },
          i: number
        ) => ({ id: String(i + 1), ...d })
      );
      (service.createManyDispositivos as jest.Mock).mockResolvedValue(
        mockDispositivos
      );

      await controller.createMany(req as Request, res as Response);

      expect(service.createManyDispositivos).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(res.json).toHaveBeenCalledWith(mockDispositivos);
    });

    it("deve retornar 500 em caso de erro", async () => {
      req.body = [
        { fabricante: "LG", modelo: "G8", caracteristicas: [] },
        { fabricante: "Sony", modelo: "XZ2", caracteristicas: [] },
      ];
      (service.createManyDispositivos as jest.Mock).mockRejectedValue(
        new Error("DB error")
      );

      await controller.createMany(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal Server Error",
      });
    });
  });
});
