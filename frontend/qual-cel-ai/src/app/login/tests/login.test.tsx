import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "../page";
import { mockAxios } from "../../../tests/mocks/axios";

// Mock do next/router
const pushMock = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

// Mock do hook useAuth
const refreshUserMock = jest.fn();
jest.mock("../../../hooks/useAuth", () => ({
  useAuth: () => ({ refreshUser: refreshUserMock }),
}));

describe("Login Component", () => {
  beforeEach(() => {
    mockAxios.reset();
    pushMock.mockClear();
    refreshUserMock.mockClear();
  });

  it("Deve renderizar todos os campos e botão", () => {
    render(<Login />);

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /entrar/i })).toBeInTheDocument();
    expect(screen.getByText(/não tem uma conta\?/i)).toBeInTheDocument();
  });

  it("Deve permitir digitar nos campos", async () => {
    render(<Login />);

    await userEvent.type(screen.getByLabelText(/username/i), "meuUser");
    await userEvent.type(screen.getByLabelText(/senha/i), "12345Ab@");

    expect(screen.getByLabelText(/username/i)).toHaveValue("meuUser");
    expect(screen.getByLabelText(/senha/i)).toHaveValue("12345Ab@");
  });

  it("Deve exibir erro quando credenciais são inválidas", async () => {
    mockAxios.onPost("/auth/login").reply(401);

    render(<Login />);

    await userEvent.type(screen.getByLabelText(/username/i), "meuUser");
    await userEvent.type(screen.getByLabelText(/senha/i), "senhaErrada");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/username e\/ou senha incorreta/i)
      ).toBeInTheDocument();
    });
  });

  it("Deve redirecionar e chamar refreshUser em login bem-sucedido", async () => {
    mockAxios.onPost("/auth/login").reply(200);

    render(<Login />);

    await userEvent.type(screen.getByLabelText(/username/i), "meuUser");
    await userEvent.type(screen.getByLabelText(/senha/i), "12345Ab@");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => {
      expect(refreshUserMock).toHaveBeenCalled();
      expect(pushMock).toHaveBeenCalledWith("/");
    });
  });

  it("Deve mostrar estado de loading durante submit", async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let resolveRequest: any;
    mockAxios.onPost("/auth/login").reply(() => {
      return new Promise((resolve) => {
        resolveRequest = resolve;
      });
    });

    render(<Login />);

    await userEvent.type(screen.getByLabelText(/username/i), "meuUser");
    await userEvent.type(screen.getByLabelText(/senha/i), "12345Ab@");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    expect(screen.getByRole("button")).toHaveTextContent(/entrando/i);

    // resolver a requisição para liberar o loading
    resolveRequest([200, {}]);

    await waitFor(() => {
      expect(screen.getByRole("button")).toHaveTextContent(/entrar/i);
    });
  });
});
