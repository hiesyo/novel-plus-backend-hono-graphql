import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const authResolvers = {
  Mutation: {
    // Auth mutations
    register: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          username: string;
          email: string;
          password: string;
          displayName?: string;
          profile?: string;
        };
      }
    ) => {
      // Input validation
      if (!input.email || !input.username || !input.password) {
        throw new Error("メールアドレス、ユーザー名、パスワードは必須です");
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.email)) {
        throw new Error("有効なメールアドレスを入力してください");
      }

      // Username validation
      if (input.username.length < 3 || input.username.length > 50) {
        throw new Error("ユーザー名は3文字以上50文字以下で入力してください");
      }

      // Password validation
      if (input.password.length < 6) {
        throw new Error("パスワードは6文字以上で入力してください");
      }

      // Check if email already exists
      const existingUserByEmail = await prisma.user.findUnique({
        where: { email: input.email },
      });
      
      if (existingUserByEmail) {
        throw new Error("このメールアドレスは既に使用されています");
      }

      // Check if username already exists
      const existingUserByUsername = await prisma.user.findUnique({
        where: { username: input.username },
      });
      
      if (existingUserByUsername) {
        throw new Error("このユーザー名は既に使用されています");
      }

      const passwordHash = await bcrypt.hash(input.password, 10);

      const user = await prisma.user.create({
        data: {
          username: input.username,
          email: input.email,
          passwordHash,
          displayName: input.displayName,
          profile: input.profile,
        },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      });

      const token = jwt.sign(
        { userId: user.id.toString() },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } as jwt.SignOptions
      );

      return { token, user };
    },

    login: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          email: string;
          password: string;
        };
      }
    ) => {
      const user = await prisma.user.findUnique({
        where: { email: input.email },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      });

      if (!user) {
        throw new Error("Invalid email or password");
      }

      const isValidPassword = await bcrypt.compare(
        input.password,
        user.passwordHash
      );
      if (!isValidPassword) {
        throw new Error("Invalid email or password");
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      const token = jwt.sign(
        { userId: user.id.toString() },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } as jwt.SignOptions
      );

      return { token, user };
    },
  },
};
