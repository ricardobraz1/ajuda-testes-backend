import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import VerifyEmailPage from "../verifyEmailPage";
import { mockAxios } from "@/tests/mocks/axios";

const pushMock = jest.fn();
const searchParamsGetMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
  useSearchParams: () => ({
    get: searchParamsGetMock,
  }),
}));

describe("VerifyEmailPage", () => {
  beforeEach(() => {
    mockAxios.reset();
    pushMock.mockReset();
    searchParamsGetMock.mockReset();
  });

  it("Deve exibir mensagem de token inválido quando não houver token na URL", async () => {
    searchParamsGetMock.mockReturnValue(null);

    render(<VerifyEmailPage />);

    expect(
      await screen.findByText(/Token de verificação inválido/i)
    ).toBeInTheDocument();
  });

  it("Deve confirmar o e-mail quando o token é válido", async () => {
    searchParamsGetMock.mockReturnValue("token-sucesso");

    mockAxios.onGet("/auth/verify-email").reply((config) => {
      expect(config.params?.token).toBe("token-sucesso");
      return [
        200,
        {
          status: "success",
          message: "E-mail verificado com sucesso.",
        },
      ];
    });

    render(<VerifyEmailPage />);
    const user = userEvent.setup();

    await waitFor(() => {
      expect(
        screen.getByText(/E-mail verificado com sucesso\./i)
      ).toBeInTheDocument();
    });

    const loginButton = screen.getByRole("button", {
      name: /ir para a tela de login/i,
    });
    await user.click(loginButton);
    expect(pushMock).toHaveBeenCalledWith("/login");
  });

  it("Deve informar quando o token estiver expirado", async () => {
    searchParamsGetMock.mockReturnValue("token-expirado");

    mockAxios.onGet("/auth/verify-email").reply(410, {
      status: "expired",
      message: "O link de verificação expirou. Solicite um novo e-mail.",
    });

    render(<VerifyEmailPage />);

    expect(
      await screen.findByText(
        /O link de verificação expirou. Solicite um novo e-mail./i
      )
    ).toBeInTheDocument();
  });
});
