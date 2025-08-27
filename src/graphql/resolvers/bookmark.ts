import { prisma } from "@/lib/prisma";
import { GraphQLContext, parseUserIdToBigInt } from "@/graphql/context";

export const bookmarkResolvers = {
  Mutation: {
    // Bookmark mutations
    addBookmark: async (
      _: unknown,
      { novelId }: { novelId: bigint },
      context: GraphQLContext
    ) => {
      const userIdBigInt = parseUserIdToBigInt(context.userId);

      const bookmark = await prisma.bookmark.create({
        data: {
          userId: userIdBigInt,
          novelId,
        },
        include: {
          user: true,
          novel: true,
        },
      });

      // Update novel bookmark count
      await prisma.novel.update({
        where: { id: novelId },
        data: { bookmarksCount: { increment: 1 } },
      });

      return bookmark;
    },

    removeBookmark: async (
      _: unknown,
      { novelId }: { novelId: bigint },
      context: GraphQLContext
    ) => {
      const userIdBigInt = parseUserIdToBigInt(context.userId);

      const deleted = await prisma.bookmark.delete({
        where: {
          userId_novelId: {
            userId: userIdBigInt,
            novelId,
          },
        },
      });

      if (deleted) {
        // Update novel bookmark count
        await prisma.novel.update({
          where: { id: novelId },
          data: { bookmarksCount: { decrement: 1 } },
        });
      }

      return !!deleted;
    },
  },
};
