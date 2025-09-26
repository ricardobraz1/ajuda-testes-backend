// ========== IMPORTANTE: colocar os jest.mock() ANTES do import do módulo sob teste ==========

import { mockUsers } from "../../../tests/mocks/usuarios";

// mocks simples que serão compartilhados nas funções
const findFirstMock = jest.fn();

// Mock do Prisma (tem que estar aqui, antes de importar CheckCredentials)
jest.mock("@prisma/client", () => {
  return {
    // PrismaClient será uma "classe" que ao ser instanciada retorna o objeto com usuario.findFirst
    PrismaClient: jest.fn().mockImplementation(() => ({
      usuario: {
        findFirst: findFirstMock,
      },
    })),
  };
});

// Mock do bcryptjs
jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
}));

//Importar o que testar (após os mocks)
import { CheckCredentials } from "../auth.service";
import { compare } from "bcryptjs";

describe("CheckCredentials", () => {
  beforeEach(() => {
    findFirstMock.mockReset();
    (compare as jest.Mock).mockReset();
  });

  it("deve retornar o usuário quando o username existir e a senha for válida", async () => {
    // arrange
    findFirstMock.mockResolvedValue(mockUsers[0]);
    (compare as jest.Mock).mockResolvedValue(true);

    // act
    const result = await CheckCredentials({
      username: "Luciano.Stamm",
      password: "12345",
    });

    // assert
    expect(result).toEqual(mockUsers[0]);
    expect(findFirstMock).toHaveBeenCalledWith({
      where: { username: "Luciano.Stamm" },
    });
    expect(compare).toHaveBeenCalledWith("12345", mockUsers[0].password);
  });

  it("deve retornar null quando o username não existir", async () => {
    findFirstMock.mockResolvedValue(null);

    const result = await CheckCredentials({
      username: "NaoExiste",
      password: "12345",
    });

    expect(result).toBeNull();
  });

  it("deve retornar null quando a senha estiver incorreta", async () => {
    findFirstMock.mockResolvedValue(mockUsers[0]);
    (compare as jest.Mock).mockResolvedValue(false);

    const result = await CheckCredentials({
      username: "Luciano.Stamm",
      password: "wrongpass",
    });

    expect(result).toBeNull();
  });
});
