import { Request, Response } from "express";
import { google } from "googleapis";
import { SignUpDTO, LoginDTO, GoogleProfile } from "./auth.types";
import {
  createUsuario,
  getUsuarioByUserName,
  getUsuario,
  getUsuarioByEmail,
  getUsuarioByCelular,
} from "../user/user.service";
import { StatusCodes } from "http-status-codes";
import { DefaultError } from "../error/erros";
import { CheckCredentials, upsertUsuarioFromGoogle } from "./auth.service";
import {
  issueEmailVerificationToken,
  verifyEmailToken,
} from "./emailVerification.service";
import { Usuario } from "@prisma/client";
import {
  getOAuthClient,
  isGoogleClientConfigured,
} from "../../utils/gmailClient";

const sanitizeUser = (user: Usuario) => ({
  idUsuario: user.idUsuario,
  username: user.username,
  nome: user.nome,
  nascimento: user.nascimento,
  email: user.email,
  celular: user.celular,
  tipo: user.tipo,
  emailVerificado: user.emailVerificado,
  verificadoEm: user.verificadoEm,
  createdAt: user.createdAt,
});

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/gmail.send",
] as const;

const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_OAUTH_REDIRECT_URI?.trim() ||
  "http://localhost:3001/api/auth/google/callback";

const FRONTEND_BASE_URL =
  process.env.APP_BASE_URL?.trim() || "http://localhost:3000";

const FRONTEND_BASE = FRONTEND_BASE_URL.replace(/\/$/, "");
const FRONTEND_CALLBACK_PATH = "/auth/google/callback";

let FRONTEND_ORIGIN = FRONTEND_BASE_URL;
try {
  FRONTEND_ORIGIN = new URL(FRONTEND_BASE_URL).origin;
} catch {
  FRONTEND_ORIGIN = FRONTEND_BASE_URL;
}

const FRONTEND_SUCCESS_FALLBACK = FRONTEND_BASE;
const FRONTEND_ERROR_FALLBACK = `${FRONTEND_BASE}${FRONTEND_CALLBACK_PATH}`;

const wantsJsonResponse = (req: Request) =>
  !!req.xhr || (req.headers.accept ?? "").includes("application/json");

const buildGoogleAuthUrl = (state?: string) => {
  const client = getOAuthClient(GOOGLE_REDIRECT_URI);
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [...GOOGLE_SCOPES],
    include_granted_scopes: true,
    state,
  });
};

interface ParsedState {
  next?: string;
  fail?: string;
  raw?: string;
}

const parseStatePayload = (state?: string): ParsedState => {
  if (!state) return {};

  try {
    const params = new URLSearchParams(state);
    const next = params.get("next") ?? undefined;
    const fail = params.get("fail") ?? undefined;
    if (next || fail) {
      return { next, fail };
    }
  } catch {
    // not a query-string payload; fall through to raw handling
  }

  return { raw: state };
};

const buildFrontendUrl = (value?: string): string | null => {
  if (!value) return null;

  try {
    if (value.startsWith("http")) {
      const url = new URL(value);
      return url.origin === FRONTEND_ORIGIN ? url.toString() : null;
    }
  } catch {
    return null;
  }

  if (value.startsWith("/")) {
    return `${FRONTEND_BASE}${value}`;
  }

  return null;
};

const resolveFrontendRedirect = (
  state: string | undefined,
  status: "success" | "error",
  message?: string
) => {
  const parsedState = parseStatePayload(state);

  if (status === "success") {
    const candidate = parsedState.next ?? parsedState.raw;
    const target =
      buildFrontendUrl(candidate) ?? FRONTEND_SUCCESS_FALLBACK;
    return target;
  }

  const candidate = parsedState.fail ?? parsedState.raw;
  const target =
    buildFrontendUrl(candidate) ?? FRONTEND_ERROR_FALLBACK;

  const redirectUrl = new URL(target);
  redirectUrl.searchParams.set("status", status);
  if (message) {
    redirectUrl.searchParams.set("message", message);
  }

  if (parsedState.next && !redirectUrl.searchParams.has("next")) {
    redirectUrl.searchParams.set("next", parsedState.next);
  }

  return redirectUrl.toString();
};

/* Cadastro */
const signup = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Adiciona um novo usuário no sistema.'
    #swagger.parameters['body'] = {
      in: 'body',
      schema: { $ref: '#/definitions/SignUpDTO' }
    }
    #swagger.responses[201] = { schema: { $ref: '#/definitions/User' } }
    #swagger.responses[400] = { description: 'Campo cadastrado' }
  */
  const data = req.body as SignUpDTO;

  try {
    if (await getUsuarioByUserName(data.username)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "username",
        message: "Username cadastrado",
      });
    }

    if (await getUsuarioByEmail(data.email)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "email",
        message: "E-mail cadastrado",
      });
    }

    if (await getUsuarioByCelular(data.celular)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        field: "celular",
        message: "Celular cadastrado",
      });
    }

    // Criar o usuário depois das validações
    const user = await createUsuario({ ...data, tipo: "1" });

    let verificationDetails:
      | { verificationUrl: string; expiresAt: Date }
      | undefined;

    try {
      const verification = await issueEmailVerificationToken({
        idUsuario: user.idUsuario,
        email: user.email,
        nome: user.nome,
      });

      verificationDetails = {
        verificationUrl: verification.verificationUrl,
        expiresAt: verification.expiresAt,
      };
    } catch (error) {
      console.error(
        "[auth] Não foi possível enviar o e-mail de verificação:",
        error
      );
    }

    return res.status(StatusCodes.CREATED).json({
      message:
        "Cadastro realizado com sucesso. Verifique seu e-mail para ativar a conta.",
      user: sanitizeUser(user),
      verification:
        process.env.NODE_ENV !== "production" ? verificationDetails : undefined,
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Login */
const login = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer login do usuário no sistema.'
    #swagger.parameters['body'] = {
      in: 'body',
      schema: { $ref: '#/definitions/LoginDTO' }
    }
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[401] = { description: 'Não autorizado' }
  */
  const data = req.body as LoginDTO;

  try {
    const user = await CheckCredentials(data);

    if (!user) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        message: "Credenciais inválidas",
      });
    }

    if (!user.emailVerificado) {
      return res.status(StatusCodes.FORBIDDEN).json({
        message:
          "E-mail não verificado. Verifique sua caixa de entrada ou solicite um novo link.",
      });
    }

    req.session.uid = user.idUsuario;
    req.session.userTypeId = user.tipo;

    return res.status(StatusCodes.OK).json({
      message: "Login realizado com sucesso",
      user: sanitizeUser(user),
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

const googleAuth = async (req: Request, res: Response) => {
  try {
    if (!isGoogleClientConfigured()) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message:
          "Credenciais Google não configuradas. Defina GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET.",
      });
    }

    const state =
      typeof req.query.state === "string" ? req.query.state : undefined;
    const authUrl = buildGoogleAuthUrl(state);

    if (wantsJsonResponse(req)) {
      return res.status(StatusCodes.OK).json({ url: authUrl });
    }

    return res.redirect(authUrl);
  } catch (err) {
    DefaultError(res, err);
  }
};

const googleCallback = async (req: Request, res: Response) => {
  const code = typeof req.query.code === "string" ? req.query.code : null;
  const state =
    typeof req.query.state === "string" ? req.query.state : undefined;

  if (!code) {
    const redirectUrl = resolveFrontendRedirect(
      state,
      "error",
      "Código de autorização ausente."
    );

    if (wantsJsonResponse(req)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "Código de autorização ausente.",
      });
    }

    return res.redirect(redirectUrl);
  }

  try {
    const oauth2Client = getOAuthClient(GOOGLE_REDIRECT_URI);
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    if (tokens.refresh_token) {
      console.log("=== GOOGLE OAUTH REFRESH TOKEN INÍCIO ===");
      console.log(
        "[google-oauth] Cole o valor abaixo em GOOGLE_REFRESH_TOKEN e reinicie o backend:"
      );
      console.log(tokens.refresh_token);
      console.log("=== GOOGLE OAUTH REFRESH TOKEN FIM ===");
    } else {
      console.warn(
        "[google-oauth] Nenhum refresh_token recebido. Confirme que acessou a URL gerada com access_type=offline e prompt=consent, e remova o acesso anterior nas Configurações de Conta Google se necessário."
      );
    }

    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    const profile = userInfo.data as GoogleProfile;

    const user = await upsertUsuarioFromGoogle({
      profile,
      tokens: {
        accessToken: tokens.access_token ?? null,
        refreshToken: tokens.refresh_token ?? null,
        idToken: tokens.id_token ?? null,
        scope: tokens.scope ?? null,
        tokenType: tokens.token_type ?? null,
        expiryDate: tokens.expiry_date ?? null,
      },
    });

    req.session.uid = user.idUsuario;
    req.session.userTypeId = user.tipo;

    const sanitized = sanitizeUser(user);

    if (wantsJsonResponse(req)) {
      return res.status(StatusCodes.OK).json({
        message: "Login via Google realizado com sucesso.",
        user: sanitized,
        refreshToken: tokens.refresh_token ?? null,
      });
    }

    const redirectUrl = resolveFrontendRedirect(state, "success");
    return res.redirect(redirectUrl);
  } catch (err) {
    console.error("[auth] Erro no callback do Google OAuth:", err);

    if (wantsJsonResponse(req)) {
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: "Falha ao completar login via Google.",
      });
    }

    const redirectUrl = resolveFrontendRedirect(
      state,
      "error",
      "Falha ao completar login via Google."
    );
    return res.redirect(redirectUrl);
  }
};

const devGetRefreshToken = async (req: Request, res: Response) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(StatusCodes.FORBIDDEN).json({
      message: "Endpoint disponível apenas em ambiente de desenvolvimento.",
    });
  }

  try {
    if (!isGoogleClientConfigured()) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message:
          "Credenciais Google não configuradas. Defina GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET.",
      });
    }

    const state =
      typeof req.query.state === "string" ? req.query.state : undefined;
    const authUrl = buildGoogleAuthUrl(state);

    return res.status(StatusCodes.OK).json({
      url: authUrl,
      scopes: GOOGLE_SCOPES,
      instructions:
        "Abra a URL em um navegador, finalize o consentimento e copie o refresh_token exibido nos logs do backend.",
    });
  } catch (err) {
    DefaultError(res, err);
  }
};
/* Logout */
const logout = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer logout do usuário no sistema.'
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[400] = { description: 'Usuário não logado' }
  */
  try {
    if (!req.session || !req.session.uid) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Usuário não logado" });
    }

    req.session.destroy((err) => {
      if (err) {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: "Erro ao encerrar sessão" });
      }

      res.clearCookie("connect.sid");
      return res
        .status(StatusCodes.OK)
        .json({ message: "Logout realizado com sucesso" });
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

/* Obter dados do usuário logado */
const me = async (req: Request, res: Response) => {
  /*
    #swagger.summary = 'Fazer Obter dados do usuário logado no sistema.'
    #swagger.responses[200] = { description: 'OK' }
    #swagger.responses[401] = { description: 'Não autenticado' }
  */
  try {
    if (!req.session || !req.session.uid) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Não autenticado" });
    }
    const user = await getUsuario(req.session.uid);
    if (!user) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Usuário não encontrado" });
    }
    return res.status(StatusCodes.OK).json(user);
  } catch (err) {
    DefaultError(res, err);
  }
};

const verifyEmail = async (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token || typeof token !== "string") {
    return res.status(StatusCodes.BAD_REQUEST).json({
      message: "Token de verificação inválido.",
      status: "invalid",
    });
  }

  try {
    const result = await verifyEmailToken(token);

    if (result.status === "invalid") {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "Token de verificação inválido ou já utilizado.",
        status: result.status,
      });
    }

    if (result.status === "expired") {
      return res.status(StatusCodes.GONE).json({
        message: "O link de verificação expirou. Solicite um novo e-mail.",
        status: result.status,
      });
    }

    if (result.status === "already-verified") {
      return res.status(StatusCodes.OK).json({
        message: "E-mail já verificado anteriormente.",
        status: result.status,
      });
    }

    return res.status(StatusCodes.OK).json({
      message: "E-mail verificado com sucesso.",
      status: result.status,
    });
  } catch (err) {
    DefaultError(res, err);
  }
};

export default {
  signup,
  login,
  logout,
  me,
  verifyEmail,
  googleAuth,
  googleCallback,
  devGetRefreshToken,
};
