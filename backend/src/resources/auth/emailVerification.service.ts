import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";
import {
  hasRefreshToken,
  isGoogleClientConfigured,
  isGmailConfigured,
  sendGmailEmail,
} from "../../utils/gmailClient";

const prisma = new PrismaClient();

const DEFAULT_EXPIRATION_HOURS = Number(
  process.env.EMAIL_VERIFICATION_TOKEN_EXPIRATION_HOURS ?? "24"
);

const APP_BASE_URL =
  process.env.APP_BASE_URL?.trim() || "http://localhost:3000";

const shouldLogVerbose = process.env.NODE_ENV !== "production";

export type VerifyEmailStatus =
  | "success"
  | "invalid"
  | "expired"
  | "already-verified";

export interface VerifyEmailResult {
  status: VerifyEmailStatus;
  email?: string;
  userId?: string;
  verifiedAt?: Date;
}

export interface IssueEmailVerificationResult {
  token: string;
  verificationUrl: string;
  expiresAt: Date;
  emailSent: boolean;
}

const getExpiryDate = () => {
  const expires = new Date();
  expires.setHours(expires.getHours() + DEFAULT_EXPIRATION_HOURS);
  return expires;
};

const buildVerificationUrl = (token: string) => {
  const url = new URL("/verify-email", APP_BASE_URL);
  url.searchParams.set("token", token);
  return url.toString();
};

interface SendMailInput {
  to: string;
  name?: string | null;
  verificationUrl: string;
  expiresAt: Date;
}

const buildEmailHtml = (name: string | null | undefined, verificationUrl: string) => `
    <p>Olá${name ? ` ${name}` : ""},</p>
    <p>Recebemos o seu cadastro. Confirme o seu e-mail clicando no botão abaixo:</p>
    <p><a href="${verificationUrl}" style="display:inline-block;padding:12px 20px;background:#0ea5e9;color:#ffffff;text-decoration:none;border-radius:6px;">Confirmar e-mail</a></p>
    <p>Se o botão não funcionar, copie e cole o link no seu navegador:</p>
    <p><a href="${verificationUrl}">${verificationUrl}</a></p>
    <p>O link expira em ${DEFAULT_EXPIRATION_HOURS} hora(s).</p>
  `;

const sendVerificationEmail = async ({
  to,
  name,
  verificationUrl,
  expiresAt,
}: SendMailInput): Promise<boolean> => {
  if (!isGoogleClientConfigured()) {
    if (shouldLogVerbose) {
      console.info(
        `[email] GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET ausentes. Link de verificação para ${to}: ${verificationUrl} (expira em ${expiresAt.toISOString()}).`
      );
    }
    return false;
  }

  if (!hasRefreshToken()) {
    if (shouldLogVerbose) {
      console.info(
        `[email] GOOGLE_REFRESH_TOKEN ausente. Use /api/auth/dev/get-refresh-token para gerar um novo token. Link de verificação para ${to}: ${verificationUrl} (expira em ${expiresAt.toISOString()}).`
      );
    }
    return false;
  }

  if (!isGmailConfigured()) {
    if (shouldLogVerbose) {
      console.info(
        `[email] Credenciais Google ausentes. Link de verificação para ${to}: ${verificationUrl} (expira em ${expiresAt.toISOString()}).`
      );
    }
    return false;
  }

  try {
    await sendGmailEmail(to, "Confirme seu e-mail", buildEmailHtml(name, verificationUrl));

    if (shouldLogVerbose) {
      console.info("E-mail enviado com sucesso via Gmail API");
    }

    return true;
  } catch (error) {
    if (shouldLogVerbose) {
      console.error("[email] Falha ao enviar e-mail de verificação:", error);
      console.info(
        `[email] Link de verificação para ${to}: ${verificationUrl} (expira em ${expiresAt.toISOString()}).`
      );
    }
    return false;
  }
};

export const issueEmailVerificationToken = async (params: {
  idUsuario: string;
  email: string;
  nome?: string | null;
}): Promise<IssueEmailVerificationResult> => {
  const token = randomBytes(32).toString("hex");
  const expiresAt = getExpiryDate();

  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({
      where: { userId: params.idUsuario },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: params.idUsuario,
        token,
        expiresAt,
      },
    }),
  ]);

  const verificationUrl = buildVerificationUrl(token);
  const emailSent = await sendVerificationEmail({
    to: params.email,
    name: params.nome,
    verificationUrl,
    expiresAt,
  });

  return {
    token,
    verificationUrl,
    expiresAt,
    emailSent,
  };
};

export const verifyEmailToken = async (
  token: string
): Promise<VerifyEmailResult> => {
  const record = await prisma.emailVerificationToken.findUnique({
    where: { token },
  });

  if (!record) {
    return { status: "invalid" };
  }

  if (record.expiresAt < new Date()) {
    await prisma.emailVerificationToken.delete({ where: { token } });
    return { status: "expired", userId: record.userId };
  }

  const user = await prisma.usuario.findUnique({
    where: { idUsuario: record.userId },
  });

  if (!user) {
    await prisma.emailVerificationToken.delete({ where: { token } });
    return { status: "invalid" };
  }

  if (user.emailVerificado) {
    await prisma.emailVerificationToken.deleteMany({
      where: { userId: user.idUsuario },
    });
    return {
      status: "already-verified",
      email: user.email,
      userId: user.idUsuario,
      verifiedAt: user.verificadoEm ?? undefined,
    };
  }

  const verifiedAt = new Date();

  await prisma.$transaction([
    prisma.usuario.update({
      where: { idUsuario: user.idUsuario },
      data: {
        emailVerificado: true,
        verificadoEm: verifiedAt,
      },
    }),
    prisma.emailVerificationToken.deleteMany({
      where: { userId: user.idUsuario },
    }),
  ]);

  return {
    status: "success",
    email: user.email,
    userId: user.idUsuario,
    verifiedAt,
  };
};
