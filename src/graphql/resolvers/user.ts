import { prisma } from "@/lib/prisma";

export const userResolvers = {
  Query: {
    // User queries
    users: async () => {
      return await prisma.user.findMany({
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      });
    },

    user: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.user.findUnique({
        where: { id },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      });
    },

    userByUsername: async (_: unknown, { username }: { username: string }) => {
      return await prisma.user.findUnique({
        where: { username },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      });
    },
  },
};
