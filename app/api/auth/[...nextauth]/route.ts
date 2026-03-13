import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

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

        const user = await User.findOne({ email: credentials.email.toLowerCase() });
        if (!user) throw new Error("Invalid email or password");

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) throw new Error("Invalid email or password");

        return { id: user._id.toString(), email: user.email };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger }) {
      // On first sign-in, grab the id
      if (user) token.id = user.id;

      // Always re-fetch from DB — this runs on every session check.
      // We intentionally ignore the `session` payload from trigger==="update"
      // so that DB is always the single source of truth.
      if (token.id) {
        await connectDB();
        const u = await User.findById(token.id).select(
          "email username verified isAdmin adminIsValidated profile"
        ).lean() as any;

        if (u) {
          const profile = u.profile ?? {};

          token.email = u.email;
          token.username = u.username ?? null;
          token.verified = u.verified ?? false;
          token.isAdmin = u.isAdmin ?? false;
          token.adminIsValidated = u.adminIsValidated ?? false;

          token.profile = {
            name: profile.name ?? null,
            avatar: profile.avatar ?? null,
            address: profile.address ?? null,
            postalCode: profile.postalCode ?? null,
            city: profile.city ?? null,
            phone: profile.phone ?? null,
            country: profile.country ?? null,
          };
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        const u = session.user as any;
        const p = (token.profile as any) ?? {};

        u.id = token.id;
        u.email = token.email;
        u.username = token.username;
        u.verified = token.verified;
        u.isAdmin = token.isAdmin;
        u.adminIsValidated = token.adminIsValidated;
        u.image = p.avatar ?? null;
        u.profile = {
          name: p.name ?? null,
          avatar: p.avatar ?? null,
          address: p.address ?? null,
          postalCode: p.postalCode ?? null,
          city: p.city ?? null,
          phone: p.phone ?? null,
          country: p.country ?? null,
        };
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
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 0,                  // re-run JWT callback on EVERY request — always fresh
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };