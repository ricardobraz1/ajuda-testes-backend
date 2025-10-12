// src/app/signup/tests/signup.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignUp from "../signupPage";
import { mockAxios } from "../../../tests/mocks/axios";
import { newUserMock } from "../../../tests/mocks/usuarios";

// Mock do next/router
const pushMock = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe("SignUp Component", () => {
  beforeEach(() => {
    mockAxios.reset(); // limpar qualquer mock anterior
    pushMock.mockClear(); // limpar chamadas anteriores do push
  });

  it("Deve renderizar todos os campos do formulário", () => {
    render(<SignUp />);

    expect(screen.getByLabelText(/nome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/data de nascimento/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/celular/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    ).toBeInTheDocument();
  });

  it("Deve permitir digitar nos campos", async () => {
    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), "Novo Usuário");
    await userEvent.type(screen.getByLabelText(/username/i), "novoUser");
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), "novo@teste.com");
    await userEvent.type(screen.getByLabelText(/celular/i), "5592929999999");
    await userEvent.type(screen.getByLabelText(/senha/i), "12345Ab@");

    expect(screen.getByLabelText(/nome/i)).toHaveValue("Novo Usuário");
    expect(screen.getByLabelText(/username/i)).toHaveValue("novoUser");
  });

  it("Deve mostrar erro quando a API retorna 400", async () => {
    mockAxios.onPost("/auth/signup").reply(400, {
      field: "username",
      message: "Username cadastrado",
    });

    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), newUserMock.nome);
    await userEvent.type(
      screen.getByLabelText(/username/i),
      newUserMock.username
    );
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), newUserMock.email);
    await userEvent.type(
      screen.getByLabelText(/celular/i),
      newUserMock.celular
    );
    await userEvent.type(screen.getByLabelText(/senha/i), newUserMock.password);

    fireEvent.click(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/username cadastrado/i)).toBeInTheDocument();
    });
  });

  it("Deve redirecionar após cadastro bem-sucedido", async () => {
    mockAxios.onPost("/auth/signup").reply(201, { idUsuario: "123" });

    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), newUserMock.nome);
    await userEvent.type(
      screen.getByLabelText(/username/i),
      newUserMock.username
    );
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), newUserMock.email);
    await userEvent.type(
      screen.getByLabelText(/celular/i),
      newUserMock.celular
    );
    await userEvent.type(screen.getByLabelText(/senha/i), newUserMock.password);

    fireEvent.click(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/login");
    });
  });

  it("Deve mostrar erro específico de campo retornado pela API", async () => {
    mockAxios.onPost("/auth/signup").reply(400, {
      field: "email",
      message: "E-mail já cadastrado",
    });

    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), newUserMock.nome);
    await userEvent.type(
      screen.getByLabelText(/username/i),
      newUserMock.username
    );
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), newUserMock.email);
    await userEvent.type(
      screen.getByLabelText(/celular/i),
      newUserMock.celular
    );
    await userEvent.type(screen.getByLabelText(/senha/i), newUserMock.password);

    fireEvent.click(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/E-mail já cadastrado/i)).toBeInTheDocument();
    });
  });

  it("Deve mostrar múltiplos erros de campo retornados pela API", async () => {
    mockAxios.onPost("/auth/signup").reply(400, {
      fieldErrors: {
        username: "Username inválido",
        password: "Senha fraca",
      },
    });

    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), newUserMock.nome);
    await userEvent.type(
      screen.getByLabelText(/username/i),
      newUserMock.username
    );
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), newUserMock.email);
    await userEvent.type(
      screen.getByLabelText(/celular/i),
      newUserMock.celular
    );
    await userEvent.type(screen.getByLabelText(/senha/i), newUserMock.password);

    fireEvent.click(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/Username inválido/i)).toBeInTheDocument();
      expect(screen.getByText(/Senha fraca/i)).toBeInTheDocument();
    });
  });

  it("Deve mostrar erro geral quando a API retorna uma string simples", async () => {
    mockAxios.onPost("/auth/signup").reply(400, "Erro desconhecido");

    render(<SignUp />);

    await userEvent.type(screen.getByLabelText(/nome/i), newUserMock.nome);
    await userEvent.type(
      screen.getByLabelText(/username/i),
      newUserMock.username
    );
    await userEvent.type(
      screen.getByLabelText(/data de nascimento/i),
      "2000-01-01"
    );
    await userEvent.type(screen.getByLabelText(/e-mail/i), newUserMock.email);
    await userEvent.type(
      screen.getByLabelText(/celular/i),
      newUserMock.celular
    );
    await userEvent.type(screen.getByLabelText(/senha/i), newUserMock.password);

    fireEvent.click(
      screen.getByRole("button", { name: /confirmar cadastro/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/Erro desconhecido/i)).toBeInTheDocument();
    });
  });
});
