import { Usuario } from "@prisma/client";

export const mockUsers: Usuario[] = [
  {
    idUsuario: "0d5b3397-8697-42fa-8b5f-c65efb6b653e",
    username: "Luciano.Stamm",
    nome: "Eddie Borer",
    nascimento: new Date("2000-03-02"),
    email: "Bethany.Bosco14@gmail.com",
    celular: "5592977777777",
    password: "$2b$10$.a8UVZKlrwvjkyd3g43eoegVwyJlDnfhYav8ZcBId/vrKJUzTqb/a",
    tipo: "1",
  },
  {
    idUsuario: "422496bb-b726-4351-bb8b-5b5faadb425d",
    username: "Brielle_Bergnaum",
    nome: "Olive Rohan",
    nascimento: new Date("2001-01-23"),
    email: "Graciela_Kunde@yahoo.com",
    celular: "5592977777779",
    password: "$2b$10$.F5SqUnFq3mXyQQIU5GRReITW55lmDerg7x7wt4NnChNa5lLskHgu",
    tipo: "0",
  },
];

export const newUserMock = {
  username: "novoUser",
  nome: "Novo Usuário",
  nascimento: new Date("2000-01-01"),
  email: "novo@teste.com",
  celular: "5592929999999",
  password: "12345Ab@",
  tipo: "1",
};

// Novo usuário para testes de fluxo de erro ou criação única
export const anotherUserMock = {
  username: "usuarioUnicoErro",
  nome: "Usuário Teste Erro",
  nascimento: new Date("1999-05-05"),
  email: "erro@teste.com",
  celular: "5592988888888",
  password: "Abc125@",
  tipo: "1",
};

export const newUserMockAuth = {
  username: "novoUser",
  nome: "Novo Usuário",
  nascimento: new Date("2000-01-01"),
  email: "novo@teste.com",
  celular: "5592929999999",
  password: "12345Ab@",
};

// Novo usuário para testes de fluxo de erro ou criação única
export const anotherUserMockAuth = {
  username: "usuarioUnicoErro",
  nome: "Usuário Teste Erro",
  nascimento: new Date("1999-05-05"),
  email: "erro@teste.com",
  celular: "5592988888888",
  password: "Abc125@",
};
