import { prisma } from "@/lib/prisma";
import { GraphQLContext, parseUserIdToBigInt } from "@/graphql/context";

export const chapterResolvers = {
  Query: {
    // Chapter queries
    chapters: async (_: unknown, { novelId }: { novelId: bigint }) => {
      return await prisma.chapter.findMany({
        where: { novelId },
        orderBy: { number: "asc" },
        include: { novel: true },
      });
    },

    chapter: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true },
      });
    },
  },

  Mutation: {
    // Chapter mutations
    createChapter: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          novelId: bigint;
          title: string;
          content: string;
          number: number;
        };
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      // Check novel ownership
      const novel = await prisma.novel.findUnique({
        where: { id: input.novelId },
      });

      if (!novel || novel.userId !== userId) {
        throw new Error("Novel not found or access denied");
      }

      const chapter = await prisma.chapter.create({
        data: input,
        include: { novel: true },
      });

      // Update novel's last chapter date
      await prisma.novel.update({
        where: { id: input.novelId },
        data: { lastChapterAt: new Date() },
      });

      return chapter;
    },

    updateChapter: async (
      _: unknown,
      {
        id,
        input,
      }: {
        id: bigint;
        input: {
          novelId: bigint;
          title: string;
          content: string;
          number: number;
        };
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      // Check ownership through novel
      const chapter = await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true },
      });

      if (!chapter || chapter.novel.userId !== userId) {
        throw new Error("Chapter not found or access denied");
      }

      return await prisma.chapter.update({
        where: { id },
        data: input,
        include: { novel: true },
      });
    },

    deleteChapter: async (
      _: unknown,
      { id }: { id: bigint },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      const chapter = await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true },
      });

      if (!chapter || chapter.novel.userId !== userId) {
        throw new Error("Chapter not found or access denied");
      }

      await prisma.chapter.delete({
        where: { id },
      });

      return true;
    },
  },
};
