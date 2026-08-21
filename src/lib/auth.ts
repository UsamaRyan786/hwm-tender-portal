import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "./auth.config";
import type { Role } from "./roles";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { connectDB } = await import("./db");
        const { User } = await import("@/models/User");

        await connectDB();
        const user = await User.findOne({
          email: parsed.data.email.toLowerCase(),
          active: true,
        }).lean();
        if (!user) return null;

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) return null;

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role as Role,
          department: user.department,
          mustChangePassword: Boolean(user.mustChangePassword),
        };
      },
    }),
  ],
});
