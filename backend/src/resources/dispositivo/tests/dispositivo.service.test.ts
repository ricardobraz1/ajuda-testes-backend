import {
  createDispositivo,
  getAllDispositivos,
  getDispositivoById,
  updateDispositivo,
  deleteDispositivo,
  createManyDispositivos,
  findMatchingDispositivos,
} from "../dispositivo.service";

import schema, { schemaBatch, pesquisaSchema } from "../dispositivo.shema";
import { prismaMock } from "../../../tests/mocks/databaseMock";
import { Prisma } from "@prisma/client";

// Tipo do Dispositivo com a relação de caracteristicas incluída
type DispositivoWithCaracs = Prisma.DispositivoGetPayload<{
  include: { caracteristicas: { include: { caracteristica: true } } };
}>;

describe("Validação de schema (Joi)", () => {
  it("deve validar um dispositivo válido", () => {
    const result = schema.validate({
      fabricante: "Samsung",
      modelo: "S21",
      caracteristicas: [{ tipo: "ram", descricao: "8GB" }],
    });
    expect(result.error).toBeUndefined();
  });

  it("deve falhar se faltar fabricante", () => {
    const result = schema.validate({
      modelo: "S21",
      caracteristicas: [{ tipo: "ram", descricao: "8GB" }],
    });
    expect(result.error?.message).toContain('"fabricante" is required');
  });

  it("deve validar lista de dispositivos no batch", () => {
    const result = schemaBatch.validate([
      {
        fabricante: "LG",
        modelo: "G8",
        caracteristicas: [{ tipo: "ram", descricao: "4GB" }],
      },
    ]);
    expect(result.error).toBeUndefined();
  });

  it("deve rejeitar batch vazio", () => {
    const result = schemaBatch.validate([]);
    expect(result.error?.message).toContain(
      "É necessário enviar pelo menos 1 dispositivo."
    );
  });

  it("deve validar pesquisa de características", () => {
    const result = pesquisaSchema.validate({
      caracteristicas: [{ tipo: "ram", descricao: "6GB" }],
    });
    expect(result.error).toBeUndefined();
  });

  it("deve rejeitar pesquisa sem características", () => {
    const result = pesquisaSchema.validate({ caracteristicas: [] });
    expect(result.error?.message).toContain(
      "É necessário fornecer pelo menos uma característica"
    );
  });
});

describe("Service de Dispositivo", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("getAllDispositivos deve delegar para prisma.findMany e retornar resultado", async () => {
    const dispositivoMock: DispositivoWithCaracs = {
      idDispositivo: "d-1",
      fabricante: "Marca",
      modelo: "M1",
      photos: [],
      CreatedAt: new Date(),
      UpdatedAt: new Date(),
      caracteristicas: [],
    };
    prismaMock.dispositivo.findMany.mockResolvedValue([dispositivoMock]);

    const result = await getAllDispositivos();
    expect(prismaMock.dispositivo.findMany).toHaveBeenCalled();
    expect(result).toEqual([dispositivoMock]);
  });

  describe("createDispositivo", () => {
    it("deve criar um dispositivo novo e chamar upsert para cada caracteristica", async () => {
      prismaMock.dispositivo.findFirst.mockResolvedValue(null);

      // upsert para uma caracteristica
      prismaMock.caracteristica.upsert.mockResolvedValue({
        idCaracteristica: "car-1",
        tipo: "ram",
        descricao: "8GB",
      });

      const dispositivoMock: DispositivoWithCaracs = {
        idDispositivo: "disp-1",
        fabricante: "Samsung",
        modelo: "S20",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [
          {
            idDispositivo: "disp-1",
            idCaracteristica: "car-1",
            caracteristica: {
              idCaracteristica: "car-1",
              tipo: "ram",
              descricao: "8GB",
            },
          },
        ],
      };

      prismaMock.dispositivo.create.mockResolvedValue(dispositivoMock);

      const payload = {
        fabricante: "Samsung",
        modelo: "S20",
        photos: [],
        caracteristicas: [{ tipo: "ram", descricao: "8GB" }],
      };

      const result = await createDispositivo(payload);

      expect(prismaMock.dispositivo.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { fabricante: "Samsung", modelo: "S20" },
        })
      );

      expect(prismaMock.caracteristica.upsert).toHaveBeenCalledTimes(1);
      expect(prismaMock.dispositivo.create).toHaveBeenCalledTimes(1);
      expect(result.fabricante).toBe("Samsung");
    });

    it("deve criar dispositivo mesmo sem caracteristicas (não chamar upsert)", async () => {
      prismaMock.dispositivo.findFirst.mockResolvedValue(null);

      const dispositivoMock: DispositivoWithCaracs = {
        idDispositivo: "disp-2",
        fabricante: "Nokia",
        modelo: "3310",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [],
      };
      prismaMock.dispositivo.create.mockResolvedValue(dispositivoMock);

      const result = await createDispositivo({
        fabricante: "Nokia",
        modelo: "3310",
        // caracteristicas omitted
      } as any);

      expect(prismaMock.caracteristica.upsert).not.toHaveBeenCalled();
      expect(prismaMock.dispositivo.create).toHaveBeenCalled();
      expect(result.modelo).toBe("3310");
    });

    it("deve lançar erro se já existir", async () => {
      prismaMock.dispositivo.findFirst.mockResolvedValue({
        idDispositivo: "disp-1",
        fabricante: "Samsung",
        modelo: "S20",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
      });

      await expect(
        createDispositivo({
          fabricante: "Samsung",
          modelo: "S20",
          photos: [],
          caracteristicas: [],
        })
      ).rejects.toThrow("Dispositivo já existe.");
    });
  });

  describe("getDispositivoById", () => {
    it("deve retornar um dispositivo pelo id", async () => {
      const dispositivoMock: DispositivoWithCaracs = {
        idDispositivo: "disp-1",
        fabricante: "Apple",
        modelo: "iPhone 14",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [],
      };

      prismaMock.dispositivo.findUnique.mockResolvedValue(dispositivoMock);

      const result = await getDispositivoById("disp-1");
      expect(result?.modelo).toBe("iPhone 14");
      expect(prismaMock.dispositivo.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { idDispositivo: "disp-1" },
          include: expect.any(Object),
        })
      );
    });
  });

  describe("updateDispositivo", () => {
    it("deve atualizar dispositivo e recriar caracteristicas quando fornecidas", async () => {
      // simula upserts para duas caracteristicas
      prismaMock.caracteristica.upsert
        .mockResolvedValueOnce({
          idCaracteristica: "car-1",
          tipo: "ram",
          descricao: "8GB",
        })
        .mockResolvedValueOnce({
          idCaracteristica: "car-2",
          tipo: "camera",
          descricao: "12MP",
        });

      const updatedMock: DispositivoWithCaracs = {
        idDispositivo: "disp-10",
        fabricante: "Xiaomi",
        modelo: "Mi 11",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [
          {
            idDispositivo: "disp-10",
            idCaracteristica: "car-1",
            caracteristica: {
              idCaracteristica: "car-1",
              tipo: "ram",
              descricao: "8GB",
            },
          },
          {
            idDispositivo: "disp-10",
            idCaracteristica: "car-2",
            caracteristica: {
              idCaracteristica: "car-2",
              tipo: "camera",
              descricao: "12MP",
            },
          },
        ],
      };

      prismaMock.dispositivo.update.mockResolvedValue(updatedMock);

      const result = await updateDispositivo("disp-10", {
        modelo: "Mi 11",
        caracteristicas: [
          { tipo: "ram", descricao: "8GB" },
          { tipo: "camera", descricao: "12MP" },
        ],
      });

      expect(prismaMock.caracteristica.upsert).toHaveBeenCalledTimes(2);
      expect(prismaMock.dispositivo.update).toHaveBeenCalled();
      expect(result?.caracteristicas.length).toBe(2);
    });

    it("deve retornar null se update falhar", async () => {
      prismaMock.dispositivo.update.mockRejectedValue(new Error("Not found"));

      const result = await updateDispositivo("disp-1", { modelo: "Nada" });
      expect(result).toBeNull();
    });
  });

  describe("deleteDispositivo", () => {
    it("deve deletar e retornar true", async () => {
      prismaMock.dispositivo.delete.mockResolvedValue({
        idDispositivo: "disp-1",
        fabricante: "Samsung",
        modelo: "S20",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
      });

      const result = await deleteDispositivo("disp-1");
      expect(result).toBe(true);
    });

    it("deve retornar false se não conseguir deletar", async () => {
      prismaMock.dispositivo.delete.mockRejectedValue(new Error("fail"));
      const result = await deleteDispositivo("disp-1");
      expect(result).toBe(false);
    });
  });

  describe("createManyDispositivos", () => {
    it("deve lançar erro se houver duplicados no payload", async () => {
      const payload = [
        { fabricante: "LG", modelo: "G8", caracteristicas: [] },
        { fabricante: "LG", modelo: "G8", caracteristicas: [] },
      ];

      await expect(createManyDispositivos(payload as any)).rejects.toThrow(
        /Payload contém duplicado/
      );
    });

    it("deve lançar erro se já existirem dispositivos no banco", async () => {
      const payload = [
        { fabricante: "LG", modelo: "G8", caracteristicas: [] },
        { fabricante: "Sony", modelo: "XZ", caracteristicas: [] },
      ];

      // primeira chamada findMany (checar existentes) retorna algo
      prismaMock.dispositivo.findMany.mockResolvedValueOnce([
        { fabricante: "LG", modelo: "G8" },
      ] as any);

      await expect(createManyDispositivos(payload as any)).rejects.toThrow(
        /Dispositivo já existe/
      );
    });

    it("deve executar o fluxo completo e retornar dispositivos criados", async () => {
      const payload = [
        {
          fabricante: "LG",
          modelo: "G8",
          caracteristicas: [{ tipo: "ram", descricao: "4GB" }],
        },
        {
          fabricante: "Sony",
          modelo: "XZ",
          caracteristicas: [{ tipo: "ram", descricao: "6GB" }],
        },
      ];

      // 1) checagem existentes -> vazio
      prismaMock.dispositivo.findMany.mockResolvedValueOnce([]);

      // 3) createMany caracteristica -> ok
      prismaMock.caracteristica.createMany.mockResolvedValue({
        count: 2,
      } as any);

      // 4) fetchedCaracteristicas
      prismaMock.caracteristica.findMany.mockResolvedValueOnce([
        { idCaracteristica: "car-1", tipo: "ram", descricao: "4GB" },
        { idCaracteristica: "car-2", tipo: "ram", descricao: "6GB" },
      ] as any);

      // 5) createMany dispositivos
      prismaMock.dispositivo.createMany.mockResolvedValue({ count: 2 } as any);

      // 6) createdDispositivos (busca IDs)
      prismaMock.dispositivo.findMany.mockResolvedValueOnce([
        { idDispositivo: "d-1", fabricante: "LG", modelo: "G8" },
        { idDispositivo: "d-2", fabricante: "Sony", modelo: "XZ" },
      ] as any);

      // 8) criar links pivot
      prismaMock.caracteristica_dispositivo.createMany.mockResolvedValue({
        count: 2,
      } as any);

      // 9) retorno final: dispositivos com caracteristicas incluídas
      const finalDevices: DispositivoWithCaracs[] = [
        {
          idDispositivo: "d-1",
          fabricante: "LG",
          modelo: "G8",
          photos: [],
          CreatedAt: new Date(),
          UpdatedAt: new Date(),
          caracteristicas: [
            {
              idDispositivo: "d-1",
              idCaracteristica: "car-1",
              caracteristica: {
                idCaracteristica: "car-1",
                tipo: "ram",
                descricao: "4GB",
              },
            },
          ],
        },
        {
          idDispositivo: "d-2",
          fabricante: "Sony",
          modelo: "XZ",
          photos: [],
          CreatedAt: new Date(),
          UpdatedAt: new Date(),
          caracteristicas: [
            {
              idDispositivo: "d-2",
              idCaracteristica: "car-2",
              caracteristica: {
                idCaracteristica: "car-2",
                tipo: "ram",
                descricao: "6GB",
              },
            },
          ],
        },
      ];

      // última chamada findMany (retorno final)
      prismaMock.dispositivo.findMany.mockResolvedValueOnce(finalDevices);

      const result = await createManyDispositivos(payload as any);

      expect(prismaMock.caracteristica.createMany).toHaveBeenCalled();
      expect(prismaMock.dispositivo.createMany).toHaveBeenCalled();
      expect(
        prismaMock.caracteristica_dispositivo.createMany
      ).toHaveBeenCalled();
      expect(result).toEqual(finalDevices);
    });
  });

  describe("findMatchingDispositivos (matching rules)", () => {
    it("deve retornar dispositivos que batem comparação textual exata", async () => {
      const dispositivoMock: DispositivoWithCaracs = {
        idDispositivo: "1",
        fabricante: "Samsung",
        modelo: "S20",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [
          {
            idDispositivo: "1",
            idCaracteristica: "car-1",
            caracteristica: {
              idCaracteristica: "car-1",
              tipo: "ram",
              descricao: "8GB",
            },
          },
        ],
      };

      prismaMock.dispositivo.findMany.mockResolvedValue([dispositivoMock]);

      const result = await findMatchingDispositivos([
        { tipo: "ram", descricao: "8GB" },
      ]);

      expect(result.length).toBe(1);
      expect(result[0].modelo).toBe("S20");
    });

    it("deve aplicar comparacao numerica para tipos numericos e respeitar >= e normalizacao", async () => {
      const dispositivoMock: DispositivoWithCaracs = {
        idDispositivo: "b-1",
        fabricante: "X",
        modelo: "BateriaX",
        photos: [],
        CreatedAt: new Date(),
        UpdatedAt: new Date(),
        caracteristicas: [
          {
            idDispositivo: "b-1",
            idCaracteristica: "car-b1",
            caracteristica: {
              idCaracteristica: "car-b1",
              tipo: "bateria",
              descricao: "4000 mAh",
            },
          },
        ],
      };

      prismaMock.dispositivo.findMany.mockResolvedValue([dispositivoMock]);

      const result = await findMatchingDispositivos([
        { tipo: "bateria", descricao: "3500" },
      ]);

      expect(result.length).toBe(1);
      expect(result[0].modelo).toBe("BateriaX");
    });

    it("deve limitar o retorno a no maximo 3 itens", async () => {
      // cria 5 dispositivos que batem o criterio textual
      const devices: DispositivoWithCaracs[] = Array.from({ length: 5 }).map(
        (_, i) => ({
          idDispositivo: `x-${i}`,
          fabricante: `F${i}`,
          modelo: `M${i}`,
          photos: [],
          CreatedAt: new Date(),
          UpdatedAt: new Date(),
          caracteristicas: [
            {
              idDispositivo: `x-${i}`,
              idCaracteristica: `car-${i}`,
              caracteristica: {
                idCaracteristica: `car-${i}`,
                tipo: "ram",
                descricao: "8GB",
              },
            },
          ],
        })
      );

      prismaMock.dispositivo.findMany.mockResolvedValue(devices);

      const result = await findMatchingDispositivos([
        { tipo: "ram", descricao: "8GB" },
      ]);

      expect(result.length).toBe(3);
    });
  });
});
