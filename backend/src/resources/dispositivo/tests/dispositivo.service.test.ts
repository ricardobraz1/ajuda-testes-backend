import { prismaMock as dataMock } from "../../../tests/mocks/databaseMock";
import { mockReset } from "jest-mock-extended";

describe("DispositivoService", () => {
  beforeEach(() => {
    // Reseta o mock do Prisma para o estado inicial antes de cada teste
    mockReset(dataMock);
  });

  afterEach(() => {
    // Restaura todos os mocks para evitar interferência entre testes
    jest.restoreAllMocks();
  });
});
