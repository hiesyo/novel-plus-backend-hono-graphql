import { prisma } from "@/lib/prisma";

export const notificationResolvers = {
  Query: {
    // Notification queries
    notifications: async (
      _: unknown,
      {
        limit,
        offset,
      }: {
        limit?: number;
        offset?: number;
      }
    ) => {
      return await prisma.notification.findMany({
        take: limit || 20,
        skip: offset || 0,
        orderBy: { publishedAt: "desc" },
      });
    },
  },
};
