import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: 'utensils', color: '#ef4444', type: 'expense' },
  { name: 'Transport', icon: 'car', color: '#3b82f6', type: 'expense' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899', type: 'expense' },
  { name: 'Bills & Utilities', icon: 'file-text', color: '#f59e0b', type: 'expense' },
  { name: 'Salary', icon: 'dollar-sign', color: '#10b981', type: 'income' },
];

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  events: {
    async createUser(message) {
      try {
        await Promise.all(
          DEFAULT_CATEGORIES.map(cat => 
            prisma.category.create({
              data: {
                ...cat,
                userId: message.user.id,
              }
            })
          )
        );
        console.log(`Seeded default categories for user ${message.user.id}`);
      } catch (err) {
        console.error("Failed to seed default categories", err);
      }
    }
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
