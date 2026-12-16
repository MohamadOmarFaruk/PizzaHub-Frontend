import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const API_URL = (
  process.env.NEXT_PUBLIC_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  premium?: boolean;
};
