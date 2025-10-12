import { cleanEnv, port, str, num, url } from "envalid";

export function validateEnv() {
  cleanEnv(process.env, {
    PORT: port(),
    NODE_ENV: str({ choices: ["development", "production"] }),
    DATABASE_URL: url(),
    BCRYPT_SALT_ROUNDS: num(),
    APP_BASE_URL: url({ default: "http://localhost:3000" }),
    EMAIL_VERIFICATION_TOKEN_EXPIRATION_HOURS: num({ default: 24 }),
    GOOGLE_CLIENT_ID: str({ default: "" }),
    GOOGLE_CLIENT_SECRET: str({ default: "" }),
    GOOGLE_REFRESH_TOKEN: str({ default: "" }),
  });
}
