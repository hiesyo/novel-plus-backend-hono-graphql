import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const devResolvers = {
  Mutation: {
    // Development/Test mutations - モックデータ作成用
    createMockData: async () => {
      try {
        // まずタグを作成
        const tags = await Promise.all([
          prisma.tag.upsert({
            where: { name: "異世界転生" },
            create: { name: "異世界転生", category: "GENRE", novelsCount: 0 },
            update: {},
          }),
          prisma.tag.upsert({
            where: { name: "魔法" },
            create: { name: "魔法", category: "KEYWORD", novelsCount: 0 },
            update: {},
          }),
          prisma.tag.upsert({
            where: { name: "冒険" },
            create: { name: "冒険", category: "KEYWORD", novelsCount: 0 },
            update: {},
          }),
          prisma.tag.upsert({
            where: { name: "恋愛" },
            create: { name: "恋愛", category: "GENRE", novelsCount: 0 },
            update: {},
          }),
          prisma.tag.upsert({
            where: { name: "SF" },
            create: { name: "SF", category: "GENRE", novelsCount: 0 },
            update: {},
          }),
          prisma.tag.upsert({
            where: { name: "ファンタジー" },
            create: { name: "ファンタジー", category: "GENRE", novelsCount: 0 },
            update: {},
          }),
        ]);

        // テストユーザーを作成
        const passwordHash = await bcrypt.hash("password123", 10);
        const testUser = await prisma.user.upsert({
          where: { email: "test@example.com" },
          create: {
            username: "testuser",
            email: "test@example.com",
            passwordHash,
            displayName: "テストユーザー",
            profile: "テスト用のユーザーアカウントです。",
          },
          update: {},
        });

        return {
          success: true,
          message: `モックデータを作成しました。タグ: ${tags.length}件, ユーザー: ${testUser.username}`,
          data: {
            tags: tags.map((t) => ({ id: t.id.toString(), name: t.name })),
            user: {
              id: testUser.id.toString(),
              username: testUser.username,
              email: testUser.email,
            },
          },
        };
      } catch (error) {
        return {
          success: false,
          message: `モックデータの作成に失敗しました: ${error}`,
          data: null,
        };
      }
    },
  },
};
