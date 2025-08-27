import { prisma } from "@/lib/prisma";
import { GraphQLContext, parseUserIdToBigInt } from "@/graphql/context";

export const novelResolvers = {
  Query: {
    // Novel queries
    novels: async (
      _: unknown,
      args: {
        limit?: number;
        offset?: number;
        status?: string;
        type?: string;
        tagIds?: bigint[];
        search?: string;
        // REST API風のフィルタリングパラメータも追加
        page?: number;
        order?: "asc" | "desc";
        sort?:
          | "updated_at"
          | "views_count"
          | "rating_avg"
          | "created_at"
          | "bookmarks_count";
        tag?: string;
      }
    ) => {
      const where: any = {};

      // 既存のフィルタリング
      if (args.status) where.status = args.status;
      if (args.type) where.type = args.type;
      if (args.search) {
        where.OR = [
          { title: { contains: args.search, mode: "insensitive" } },
          { description: { contains: args.search, mode: "insensitive" } },
        ];
      }
      if (args.tagIds && args.tagIds.length > 0) {
        where.novelTags = {
          some: {
            tagId: { in: args.tagIds },
          },
        };
      }

      // REST API風のタグ名でのフィルタリング
      if (args.tag) {
        where.novelTags = {
          some: {
            tag: {
              name: args.tag,
            },
          },
        };
      }

      // ページネーション設定
      const limit = args.limit || 20;
      const page = args.page || 1;
      const offset = args.offset || (page - 1) * limit;

      // ソート設定
      let orderBy: any = { updatedAt: "desc" }; // デフォルト

      if (args.sort) {
        const direction = args.order || "desc";
        switch (args.sort) {
          case "views_count":
            orderBy = { viewsCount: direction };
            break;
          case "rating_avg":
            orderBy = { ratingAvg: direction };
            break;
          case "bookmarks_count":
            orderBy = { bookmarksCount: direction };
            break;
          case "created_at":
            orderBy = { createdAt: direction };
            break;
          default: // updated_at
            orderBy = { updatedAt: direction };
        }
      }

      return await prisma.novel.findMany({
        where,
        take: limit,
        skip: offset,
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
        orderBy,
      });
    },

    // ページネーション情報も含む小説一覧クエリ（REST API風）
    novelsWithPagination: async (
      _: unknown,
      args: {
        page?: number;
        limit?: number;
        status?: string;
        type?: string;
        tag?: string;
        sort?:
          | "updated_at"
          | "views_count"
          | "rating_avg"
          | "created_at"
          | "bookmarks_count";
        order?: "asc" | "desc";
      }
    ) => {
      const where: any = {};

      if (args.status) where.status = args.status;
      if (args.type) where.type = args.type;
      if (args.tag) {
        where.novelTags = {
          some: {
            tag: {
              name: args.tag,
            },
          },
        };
      }

      const limit = args.limit || 10;
      const page = args.page || 1;
      const offset = (page - 1) * limit;

      // ソート設定
      let orderBy: any = { updatedAt: "desc" };
      if (args.sort) {
        const direction = args.order || "desc";
        switch (args.sort) {
          case "views_count":
            orderBy = { viewsCount: direction };
            break;
          case "rating_avg":
            orderBy = { ratingAvg: direction };
            break;
          case "bookmarks_count":
            orderBy = { bookmarksCount: direction };
            break;
          case "created_at":
            orderBy = { createdAt: direction };
            break;
          default:
            orderBy = { updatedAt: direction };
        }
      }

      // 総件数を取得
      const totalCount = await prisma.novel.count({ where });
      const totalPages = Math.ceil(totalCount / limit);

      // 小説データを取得
      const novels = await prisma.novel.findMany({
        where,
        take: limit,
        skip: offset,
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
        orderBy,
      });

      return {
        novels,
        pagination: {
          currentPage: page,
          perPage: limit,
          totalCount,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      };
    },

    novel: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.novel.findUnique({
        where: { id },
        include: {
          author: true,
          chapters: {
            orderBy: { number: "asc" },
          },
          novelTags: {
            include: { tag: true },
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      });
    },

    popularNovels: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.novel.findMany({
        take: limit || 10,
        orderBy: [{ viewsCount: "desc" }, { bookmarksCount: "desc" }],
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
      });
    },

    recentNovels: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.novel.findMany({
        take: limit || 10,
        orderBy: { createdAt: "desc" },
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
      });
    },
  },

  Mutation: {
    // シンプルな小説作成mutation（テスト用）
    createSimpleNovel: async (
      _: unknown,
      {
        title,
        description,
      }: {
        title: string;
        description?: string;
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      // デフォルトタグを取得（存在しない場合は作成）
      const defaultTag = await prisma.tag.upsert({
        where: { name: "その他" },
        create: { name: "その他", category: "OTHER", novelsCount: 0 },
        update: {},
      });

      const novel = await prisma.novel.create({
        data: {
          userId,
          title,
          description: description || `${title}の物語です。`,
          status: "ONGOING",
          type: "MEDIUM_STORY",
          novelTags: {
            create: [
              {
                tagId: defaultTag.id,
              },
            ],
          },
        },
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
      });

      // タグの使用回数を更新
      await prisma.tag.update({
        where: { id: defaultTag.id },
        data: { novelsCount: { increment: 1 } },
      });

      return novel;
    },

    // Novel mutations
    createNovel: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          title: string;
          description?: string;
          coverUrl?: string;
          status: string;
          type: string;
          tagIds: bigint[];
        };
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      const novel = await prisma.novel.create({
        data: {
          userId,
          title: input.title,
          description: input.description,
          coverUrl: input.coverUrl,
          status: input.status as any,
          type: input.type as any,
          novelTags: {
            create: input.tagIds.map((tagId) => ({
              tagId,
            })),
          },
        },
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
      });

      // Update tag counts
      await prisma.tag.updateMany({
        where: { id: { in: input.tagIds } },
        data: { novelsCount: { increment: 1 } },
      });

      return novel;
    },

    updateNovel: async (
      _: unknown,
      {
        id,
        input,
      }: {
        id: bigint;
        input: {
          title: string;
          description?: string;
          coverUrl?: string;
          status: string;
          type: string;
          tagIds: bigint[];
        };
      },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      // Check ownership
      const existingNovel = await prisma.novel.findUnique({
        where: { id },
        include: { novelTags: true },
      });

      if (!existingNovel || existingNovel.userId !== userId) {
        throw new Error("Novel not found or access denied");
      }

      // Remove old tag associations
      await prisma.novelTag.deleteMany({
        where: { novelId: id },
      });

      // Update tag counts (decrement old tags)
      const oldTagIds = existingNovel.novelTags.map((nt) => nt.tagId);
      await prisma.tag.updateMany({
        where: { id: { in: oldTagIds } },
        data: { novelsCount: { decrement: 1 } },
      });

      const novel = await prisma.novel.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          coverUrl: input.coverUrl,
          status: input.status as any,
          type: input.type as any,
          novelTags: {
            create: input.tagIds.map((tagId) => ({
              tagId,
            })),
          },
        },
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
      });

      // Update tag counts (increment new tags)
      await prisma.tag.updateMany({
        where: { id: { in: input.tagIds } },
        data: { novelsCount: { increment: 1 } },
      });

      return novel;
    },

    deleteNovel: async (
      _: unknown,
      { id }: { id: bigint },
      context: GraphQLContext
    ) => {
      const userId = parseUserIdToBigInt(context.userId);

      const novel = await prisma.novel.findUnique({
        where: { id },
        include: { novelTags: true },
      });

      if (!novel || novel.userId !== userId) {
        throw new Error("Novel not found or access denied");
      }

      // Update tag counts
      const tagIds = novel.novelTags.map((nt) => nt.tagId);
      await prisma.tag.updateMany({
        where: { id: { in: tagIds } },
        data: { novelsCount: { decrement: 1 } },
      });

      await prisma.novel.delete({
        where: { id },
      });

      return true;
    },
  },

  // Field resolvers
  Novel: {
    tags: async (parent: any) => {
      const novelTags = await prisma.novelTag.findMany({
        where: { novelId: parent.id },
        include: { tag: true },
      });
      return novelTags.map((nt) => nt.tag);
    },
  },
};
