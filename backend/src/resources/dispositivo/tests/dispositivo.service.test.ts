import { prismaMock } from "../../../tests/mocks/databaseMock";
import {
  getAllDispositivos,
  createDispositivo,
  getDispositivoById,
  updateDispositivo,
  deleteDispositivo,
  createManyDispositivos,
  findMatchingDispositivos,
} from "../dispositivo.service";
import {
  mockDispositivos,
  newDispositivoMock,
  DispositivoComCaracteristicas,
} from "../../../tests/mocks/dispositivos";

describe("Dispositivo Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("getAllDispositivos", () => {
    it("deve retornar todos os dispositivos", async () => {
      prismaMock.dispositivo.findMany.mockResolvedValue(
        mockDispositivos as DispositivoComCaracteristicas[]
      );

      const result = await getAllDispositivos();

      expect(prismaMock.dispositivo.findMany).toHaveBeenCalled();
      expect(result).toEqual(mockDispositivos);
    });
  });

  describe("createDispositivo", () => {
    it("deve criar novo dispositivo com características", async () => {
      prismaMock.dispositivo.findFirst.mockResolvedValue(null);
      prismaMock.caracteristica.upsert.mockResolvedValue({
        idCaracteristica: "carac1",
        tipo: "ram",
        descricao: "8",
      } as any);
      prismaMock.dispositivo.create.mockResolvedValue(mockDispositivos[0] as any);

      const result = await createDispositivo(newDispositivoMock as any);

      expect(prismaMock.dispositivo.findFirst).toHaveBeenCalled();
      expect(prismaMock.dispositivo.create).toHaveBeenCalled();
      expect(result).toEqual(mockDispositivos[0]);
    });

    it("deve lançar erro se dispositivo já existir", async () => {
      prismaMock.dispositivo.findFirst.mockResolvedValue(mockDispositivos[0] as any);

      await expect(createDispositivo(newDispositivoMock as any)).rejects.toThrow(
        "Dispositivo já existe."
      );
    });
  });

  describe("getDispositivoById", () => {
    it("deve retornar o dispositivo correspondente", async () => {
      prismaMock.dispositivo.findUnique.mockResolvedValue(mockDispositivos[0] as any);

      const result = await getDispositivoById("a1b2c3");

      expect(prismaMock.dispositivo.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { idDispositivo: "a1b2c3" },
        })
      );
      expect(result).toEqual(mockDispositivos[0]);
    });
  });

  describe("updateDispositivo", () => {
    it("deve atualizar um dispositivo", async () => {
      prismaMock.caracteristica.upsert.mockResolvedValue({
        idCaracteristica: "carac1",
        tipo: "ram",
        descricao: "8",
      } as any);
      prismaMock.dispositivo.update.mockResolvedValue(mockDispositivos[0] as any);

      const result = await updateDispositivo("a1b2c3", newDispositivoMock as any);

      expect(prismaMock.dispositivo.update).toHaveBeenCalled();
      expect(result).toEqual(mockDispositivos[0]);
    });

    it("deve retornar null se o update lançar exceção", async () => {
      prismaMock.dispositivo.update.mockRejectedValue(new Error("falha"));
      prismaMock.caracteristica.upsert.mockResolvedValue({
        idCaracteristica: "fake-id",
        tipo: "ram",
        descricao: "fake",
      } as any);

      const result = await updateDispositivo("a1b2c3", newDispositivoMock as any);

      expect(result).toBeNull();
    });
  });

  describe("deleteDispositivo", () => {
    it("deve deletar um dispositivo e retornar true", async () => {
      prismaMock.dispositivo.delete.mockResolvedValue(mockDispositivos[0] as any);

      const result = await deleteDispositivo("a1b2c3");

      expect(prismaMock.dispositivo.delete).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it("deve retornar false se lançar erro", async () => {
      prismaMock.dispositivo.delete.mockRejectedValue(new Error("erro"));

      const result = await deleteDispositivo("naoexiste");

      expect(result).toBe(false);
    });
  });

  describe("createManyDispositivos", () => {
    it("deve criar múltiplos dispositivos sem duplicar", async () => {
      const createdDispositivos = [
        {
          idDispositivo: "id1",
          fabricante: "Xiaomi",
          modelo: "Redmi 12",
          photos: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          idDispositivo: "id2",
          fabricante: "Asus",
          modelo: "Zenfone 10",
          photos: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const novos = [
        {
          fabricante: "Xiaomi",
          modelo: "Redmi 12",
          photos: null,
          caracteristicas: [
            { tipo: "ram", descricao: "8" },
            { tipo: "battery", descricao: "5000" },
          ],
        },
        {
          fabricante: "Asus",
          modelo: "Zenfone 10",
          photos: null,
          caracteristicas: [
            { tipo: "ram", descricao: "8" },
            { tipo: "battery", descricao: "5000" },
          ],
        },
      ];

      // Mock da busca inicial (sem duplicados)
      prismaMock.dispositivo.findMany.mockResolvedValueOnce([]);
      // Mock do createMany
      prismaMock.dispositivo.createMany.mockResolvedValue({ count: 2 } as any);
      // Mock da busca final (dispositivos criados)
      prismaMock.dispositivo.findMany.mockResolvedValue(createdDispositivos as any);
      // Mock das características
      prismaMock.caracteristica.findMany.mockResolvedValue([
        { idCaracteristica: "carac1", tipo: "ram", descricao: "8" },
        { idCaracteristica: "carac2", tipo: "battery", descricao: "5000" },
      ] as any);

      const result = await createManyDispositivos(novos as any);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
      expect(result[0]).toHaveProperty("idDispositivo");
      expect(result[1]).toHaveProperty("idDispositivo");
    });
  });

  describe("findMatchingDispositivos", () => {
    it("deve retornar dispositivos com matchScore calculado", async () => {
      prismaMock.dispositivo.findMany.mockResolvedValue(mockDispositivos as any);

      const criterios = [{ tipo: "ram", descricao: "6" }];

      const result = await findMatchingDispositivos(criterios as any);

      expect(result[0]).toHaveProperty("matchScore");
      expect(result.length).toBeLessThanOrEqual(3);
    });

    it("deve lançar erro se critérios estiverem vazios", async () => {
      await expect(findMatchingDispositivos([] as any)).rejects.toThrow(
        "Critérios de pesquisa são obrigatórios."
      );
    });
  });
});
