import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import User from "@/models/User";
import { connectDB } from "@/lib/db";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        await connectDB();

        const user = await User.findOne({
          email: credentials.email.toLowerCase(),
        });

        if (!user) {
          throw new Error("Invalid email or password");
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        // ── Mirror: Accounts.validateLoginAttempt → update updatedAt ──
        await User.findByIdAndUpdate(user._id, { updatedAt: new Date() });

        return {
          id: user._id.toString(),
          email: user.email,
          verified: user.verified,
          adminIsValidated: user.adminIsValidated,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // Persist extra fields from authorize() into the JWT
      if (user) {
        token.id = user.id;
        token.verified = (user as any).verified;
        token.adminIsValidated = (user as any).adminIsValidated;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose extra fields on the session object
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).verified = token.verified;
        (session.user as any).adminIsValidated = token.adminIsValidated;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };