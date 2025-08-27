import { prisma } from "@/lib/prisma";
import { GraphQLContext, parseUserIdToBigInt } from "@/graphql/context";

export const ratingResolvers = {
  Mutation: {
    // Rating mutations
    rateNovel: async (
      _: unknown,
      {
        novelId,
        score,
      }: {
        novelId: bigint;
        score: number;
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      if (score < 1 || score > 5) {
        throw new Error("Score must be between 1 and 5");
      }

      const rating = await prisma.rating.upsert({
        where: {
          userId_novelId: {
            userId,
            novelId,
          },
        },
        create: {
          userId,
          novelId,
          score,
        },
        update: {
          score,
        },
        include: {
          user: true,
          novel: true,
        },
      });

      // Recalculate novel rating average
      const ratings = await prisma.rating.findMany({
        where: { novelId },
      });

      const avgRating =
        ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length;

      await prisma.novel.update({
        where: { id: novelId },
        data: {
          ratingAvg: avgRating,
          ratingsCount: ratings.length,
        },
      });

      return rating;
    },
  },
};
