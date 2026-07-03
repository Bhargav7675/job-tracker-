import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "./db";
import { authConfig } from "./auth.config";
import { syncGmailTokensFromAccount } from "@/services/gmail/connect";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  events: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.id) {
        await syncGmailTokensFromAccount(user.id);
      }
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        const path = url;
        // After login, always land on dashboard — not settings
        if (path === "/" || path.startsWith("/settings")) {
          return `${baseUrl}/dashboard`;
        }
        return `${baseUrl}${path}`;
      }
      if (url.startsWith(baseUrl)) {
        try {
          const path = new URL(url).pathname;
          if (path === "/" || path.startsWith("/settings")) {
            return `${baseUrl}/dashboard`;
          }
        } catch {
          return `${baseUrl}/dashboard`;
        }
        return url;
      }
      return `${baseUrl}/dashboard`;
    },
    jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
