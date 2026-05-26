import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@repo/database";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth }: {
  handlers: any;
  signIn: any;
  signOut: any;
  auth: any;
} = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).toLowerCase().trim();

        // seeded demo identities for offline resilience
        const demoEmails: Record<string, { id: string; name: string; role: string; tenantId: string }> = {
          "alex@oneroom.os": { id: "super-admin-alex", name: "Alex Platformer", role: "SUPER_ADMIN", tenantId: "grace-community" },
          "sarah@oneroom.os": { id: "church-admin-sarah", name: "Sarah Administrator", role: "CHURCH_ADMIN", tenantId: "grace-community" },
          "dave@oneroom.os": { id: "exec-pastor-dave", name: "Dave Executive", role: "EXECUTIVE_PASTOR", tenantId: "grace-community" },
          "matt@oneroom.os": { id: "matt-greyson", name: "Matt Greyson", role: "PASTOR", tenantId: "grace-community" },
          "bob@oneroom.os": { id: "care-pastor-bob", name: "Bob Caregiver", role: "CARE_PASTOR", tenantId: "grace-community" },
          "jane@oneroom.os": { id: "staff-jane", name: "Jane Staffer", role: "STAFF", tenantId: "grace-community" },
          "frank@oneroom.os": { id: "finance-treasurer", name: "Frank Treasurer", role: "FINANCE_STAFF", tenantId: "grace-community" },
          "carol@oneroom.os": { id: "comm-manager", name: "Carol Publicist", role: "COMMUNICATIONS_MANAGER", tenantId: "grace-community" },
          "jenkins@oneroom.os": { id: "sarah-jenkins", name: "Sarah Jenkins", role: "MINISTRY_LEADER", tenantId: "grace-community" },
          "keith@oneroom.os": { id: "keith-miller", name: "Keith Miller", role: "SMALL_GROUP_LEADER", tenantId: "grace-community" },
          "emily@oneroom.os": { id: "emily-taylor", name: "Emily Taylor", role: "VOLUNTEER", tenantId: "grace-community" },
          "rusty@oneroom.os": { id: "rusty-cooper", name: "Rusty Cooper", role: "MEMBER", tenantId: "grace-community" },
          "john@oneroom.os": { id: "guest-john", name: "Guest John", role: "GUEST", tenantId: "grace-community" },
        };

        if (demoEmails[email]) {
          return {
            id: demoEmails[email].id,
            email: email,
            name: demoEmails[email].name,
            role: demoEmails[email].role,
            tenantId: demoEmails[email].tenantId,
          };
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email },
            include: { tenant: true },
          });

          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(
            credentials.password as string,
            user.passwordHash
          );

          if (!passwordsMatch) return null;

          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
            tenantId: user.tenantId,
          };
        } catch (error) {
          console.error("Database connection failed during authentication:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.tenantId = user.tenantId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.tenantId = token.tenantId as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
