import { prisma } from "@/lib/prisma";

export const rankingResolvers = {
  Query: {
    // Ranking queries
    rankings: async (
      _: unknown,
      {
        type,
        category,
        limit,
      }: {
        type: any;
        category: any;
        limit?: number;
      }
    ) => {
      return await prisma.ranking.findMany({
        where: { type, category },
        take: limit || 20,
        orderBy: { rank: "asc" },
        include: { novel: true },
      });
    },
  },
};
