import { prisma } from "@/lib/prisma";

export const tagResolvers = {
  Query: {
    // Tag queries
    tags: async () => {
      return await prisma.tag.findMany({
        orderBy: { name: "asc" },
      });
    },

    tag: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.tag.findUnique({
        where: { id },
      });
    },

    popularTags: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.tag.findMany({
        take: limit || 20,
        orderBy: { novelsCount: "desc" },
      });
    },
  },

  // Field resolvers
  Tag: {
    novels: async (parent: any) => {
      const novelTags = await prisma.novelTag.findMany({
        where: { tagId: parent.id },
        include: {
          novel: {
            include: {
              author: true,
              chapters: true,
              novelTags: {
                include: { tag: true },
              },
              bookmarks: true,
              ratings: true,
              rankings: true,
            },
          },
        },
      });
      return novelTags.map((nt) => nt.novel);
    },
  },
};
