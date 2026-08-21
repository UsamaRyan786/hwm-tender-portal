import type { NextAuthConfig } from "next-auth";
import type { Role } from "./roles";

/**
 * Edge-safe auth config (no mongoose / Node-only imports).
 * Used by middleware. Full Credentials provider lives in auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const isPublic =
        path.startsWith("/login") ||
        path.startsWith("/signup") ||
        path.startsWith("/forgot-password") ||
        path.startsWith("/api/auth") ||
        path.startsWith("/api/signup") ||
        path.startsWith("/api/password");

      if (isPublic) return true;
      return !!auth?.user;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role as Role;
        token.department = user.department;
        token.mustChangePassword = Boolean(user.mustChangePassword);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = token.role as Role;
        session.user.department = (token.department as string | null) ?? null;
        session.user.mustChangePassword = Boolean(token.mustChangePassword);
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
