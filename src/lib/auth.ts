import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Corporate Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@pharma.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }
        
        // 1. Locate the User Record
        let user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        const appEnv = process.env.APP_ENV || 'sandbox';

        // 2. Production Environment: Strict Cryptography Required
        if (appEnv === 'production') {
          if (!user) throw new Error("Invalid credentials");
          if (credentials.password === "test") throw new Error("[FATAL] Part 11 Violation: Mock passwords are mathematically locked out of Production environments.");
          
          // Future implementation: const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
          throw new Error("Production Cryptographic Engine not localized yet.");
        } 
        
        // 3. Sandbox / Quality Environments: Mock "test" Authentication Permitted
        if (appEnv === 'sandbox' || appEnv === 'quality') {
          if (credentials.password !== "test") throw new Error("Invalid testing credentials. Use mock password 'test'.");
          
          // Auto-seed an emergency Admin if the DB was freshly wiped
          if (!user && credentials.email === "admin@pharma.com") {
            user = await prisma.user.create({
              data: {
                email: "admin@pharma.com",
                name: "System Administrator",
                passwordHash: "mocked-hash-sandbox", 
                role: "HOD",
                department: "Corporate Quality"
              }
            });
          }

          if (!user) throw new Error("No user found in simulation database.");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          department: user.department,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Persist role & department to the token right after sign in
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.department = (user as any).department;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).department = token.department;
      }
      return session;
    }
  },
  pages: {
    signIn: "/auth/signin"
  }
};
