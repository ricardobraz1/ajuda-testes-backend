import {
  getUsuarioByUserName,
  getUsuarios,
  createUsuario,
  getUsuario,
  updateUsuario,
  deleteUsuario,
  changePasswordUsuario,
} from "../user.service";
import { mockUsers } from "../../../tests/mocks/usuarios";
import { compare, hash, genSalt } from "bcryptjs";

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
          const novo = { ...data, idUsuario: "novo-id" };
          mockUsers.push(novo as any);
          return novo;
        }),
        update: jest.fn(({ where, data }: any) => {
          const idx = mockUsers.findIndex(
            (u) => u.idUsuario === where.idUsuario
          );
          if (idx > -1) {
            mockUsers[idx] = { ...mockUsers[idx], ...data };
            return mockUsers[idx];
          }
          return null;
        }),
        delete: jest.fn(({ where }: any) => {
          const idx = mockUsers.findIndex(
            (u) => u.idUsuario === where.idUsuario
          );
          if (idx > -1) {
            mockUsers.splice(idx, 1);
            return true;
          }
          return false;
        }),
      },
    })),
  };
});

jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
  genSalt: jest.fn(() => "salt"),
  hash: jest.fn((pwd: string) => `hashed-${pwd}`),
}));

describe("User Service", () => {
  it("deve retornar um usuário pelo username", async () => {
    const user = await getUsuarioByUserName(mockUsers[0].username);
    expect(user).toEqual(mockUsers[0]);
  });

  it("deve retornar todos os usuários", async () => {
    const users = await getUsuarios();
    expect(users).toEqual(mockUsers);
  });

  it("deve criar um novo usuário", async () => {
    const novoUser = {
      username: "novoUser",
      nome: "Novo Usuário",
      nascimento: new Date("2000-01-01"),
      email: "novo@teste.com",
      celular: "5592999999999",
      password: "12345",
      tipo: "1",
    };

    const user = await createUsuario(novoUser);
    expect(user.username).toBe(novoUser.username);
    expect(user.password).toBe(`hashed-${novoUser.password}`);
  });

  it("deve retornar usuário pelo id", async () => {
    const user = await getUsuario(mockUsers[0].idUsuario);
    expect(user).toEqual(mockUsers[0]);
  });

  it("deve atualizar usuário", async () => {
    const updated = await updateUsuario(mockUsers[0].idUsuario, {
      nome: "Nome Alterado",
      username: mockUsers[0].username,
      email: mockUsers[0].email,
      celular: mockUsers[0].celular,
      tipo: mockUsers[0].tipo,
      nascimento: mockUsers[0].nascimento,
    });
    expect(updated).not.toBeNull();
    expect(updated!.nome).toBe("Nome Alterado");
  });

  it("deve deletar usuário existente", async () => {
    const result = await deleteUsuario(mockUsers[1].idUsuario);
    expect(result).toBe(true);
  });

  it("deve alterar senha se oldPwd estiver correto", async () => {
    (compare as jest.Mock).mockResolvedValue(true);
    const result = await changePasswordUsuario(
      mockUsers[0].idUsuario,
      "12345",
      "nova123"
    );
    expect(result).toBe(true);
  });

  it("não deve alterar senha se oldPwd estiver incorreto", async () => {
    (compare as jest.Mock).mockResolvedValue(false);
    const result = await changePasswordUsuario(
      mockUsers[0].idUsuario,
      "errado",
      "nova123"
    );
    expect(result).toBe(false);
  });
});
