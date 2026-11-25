import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { env, getCanonicalOrigin } from "@/lib/config/env";
import type { Role } from "@/modules/auth/roles";
import { authorizeLoginCredentials } from "@/server/security/login-protection";

process.env.AUTH_URL = getCanonicalOrigin().origin;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: env.AUTH_TRUST_HOST === "true",
  secret: env.AUTH_SECRET ?? process.env.AUTH_SECRET,
  useSecureCookies: env.NODE_ENV === "production",
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        path: "/",
      },
    },
  },
  session: {
    strategy: "jwt",
    maxAge: env.SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        return authorizeLoginCredentials(credentials, request);
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.userId = user.id;
      }
      if ("roles" in (user ?? {}) && Array.isArray(user.roles)) {
        token.roles = user.roles;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.userId === "string" ? token.userId : (token.sub ?? "");
        session.user.roles = Array.isArray(token.roles) ? (token.roles as Role[]) : [];
      }
      return session;
    },
  },
});
