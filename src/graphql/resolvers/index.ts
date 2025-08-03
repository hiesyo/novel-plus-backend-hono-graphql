import { prisma } from '@/lib/prisma'
import { GraphQLScalarType, Kind } from 'graphql'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// Custom scalar types
const DateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'A valid date time value.',
  serialize: (value: unknown) => {
    if (value instanceof Date) {
      return value.toISOString()
    }
    throw new Error('Value is not an instance of Date.')
  },
  parseValue: (value: unknown) => {
    if (typeof value === 'string') {
      return new Date(value)
    }
    throw new Error('Value is not a valid DateTime string.')
  },
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value)
    }
    return null
  },
})

const BigIntScalar = new GraphQLScalarType({
  name: 'BigInt',
  description: 'A valid BigInt value.',
  serialize: (value: unknown) => {
    if (typeof value === 'bigint') {
      return value.toString()
    }
    throw new Error('Value is not a BigInt.')
  },
  parseValue: (value: unknown) => {
    if (typeof value === 'string') {
      return BigInt(value)
    }
    throw new Error('Value is not a valid BigInt string.')
  },
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) {
      return BigInt(ast.value)
    }
    return null
  },
})

export const resolvers = {
  DateTime: DateTimeScalar,
  BigInt: BigIntScalar,

  Query: {
    // User queries
    users: async () => {
      return await prisma.user.findMany({
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      })
    },

    user: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.user.findUnique({
        where: { id },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      })
    },

    userByUsername: async (_: unknown, { username }: { username: string }) => {
      return await prisma.user.findUnique({
        where: { username },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      })
    },

    // Novel queries
    novels: async (_: unknown, args: {
      limit?: number
      offset?: number
      status?: string
      type?: string
      tagIds?: bigint[]
      search?: string
    }) => {
      const where: any = {}

      if (args.status) where.status = args.status
      if (args.type) where.type = args.type
      if (args.search) {
        where.OR = [
          { title: { contains: args.search, mode: 'insensitive' } },
          { description: { contains: args.search, mode: 'insensitive' } },
        ]
      }
      if (args.tagIds && args.tagIds.length > 0) {
        where.novelTags = {
          some: {
            tagId: { in: args.tagIds }
          }
        }
      }

      return await prisma.novel.findMany({
        where,
        take: args.limit || 20,
        skip: args.offset || 0,
        include: {
          author: true,
          chapters: true,
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
        orderBy: { updatedAt: 'desc' }
      })
    },

    novel: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.novel.findUnique({
        where: { id },
        include: {
          author: true,
          chapters: {
            orderBy: { number: 'asc' }
          },
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      })
    },

    popularNovels: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.novel.findMany({
        take: limit || 10,
        orderBy: [
          { viewsCount: 'desc' },
          { bookmarksCount: 'desc' }
        ],
        include: {
          author: true,
          chapters: true,
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      })
    },

    recentNovels: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.novel.findMany({
        take: limit || 10,
        orderBy: { createdAt: 'desc' },
        include: {
          author: true,
          chapters: true,
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      })
    },

    // Chapter queries
    chapters: async (_: unknown, { novelId }: { novelId: bigint }) => {
      return await prisma.chapter.findMany({
        where: { novelId },
        orderBy: { number: 'asc' },
        include: { novel: true },
      })
    },

    chapter: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true },
      })
    },

    // Tag queries
    tags: async () => {
      return await prisma.tag.findMany({
        orderBy: { name: 'asc' },
      })
    },

    tag: async (_: unknown, { id }: { id: bigint }) => {
      return await prisma.tag.findUnique({
        where: { id },
      })
    },

    popularTags: async (_: unknown, { limit }: { limit?: number }) => {
      return await prisma.tag.findMany({
        take: limit || 20,
        orderBy: { novelsCount: 'desc' },
      })
    },

    // Ranking queries
    rankings: async (_: unknown, { type, category, limit }: {
      type: any
      category: any
      limit?: number
    }) => {
      return await prisma.ranking.findMany({
        where: { type, category },
        take: limit || 20,
        orderBy: { rank: 'asc' },
        include: { novel: true },
      })
    },

    // Notification queries
    notifications: async (_: unknown, { limit, offset }: {
      limit?: number
      offset?: number
    }) => {
      return await prisma.notification.findMany({
        take: limit || 20,
        skip: offset || 0,
        orderBy: { publishedAt: 'desc' },
      })
    },
  },

  Mutation: {
    // Auth mutations
    register: async (_: unknown, { input }: {
      input: {
        username: string
        email: string
        password: string
        displayName?: string
        profile?: string
      }
    }) => {
      const passwordHash = await bcrypt.hash(input.password, 10)
      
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
      })

      const token = jwt.sign(
        { userId: user.id.toString() },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
      )

      return { token, user }
    },

    login: async (_: unknown, { input }: {
      input: {
        email: string
        password: string
      }
    }) => {
      const user = await prisma.user.findUnique({
        where: { email: input.email },
        include: {
          novels: true,
          bookmarks: true,
          ratings: true,
        },
      })

      if (!user) {
        throw new Error('Invalid email or password')
      }

      const isValidPassword = await bcrypt.compare(input.password, user.passwordHash)
      if (!isValidPassword) {
        throw new Error('Invalid email or password')
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      })

      const token = jwt.sign(
        { userId: user.id.toString() },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
      )

      return { token, user }
    },

    // Novel mutations
    createNovel: async (_: unknown, { input }: {
      input: {
        title: string
        description?: string
        coverUrl?: string
        status: string
        type: string
        tagIds: bigint[]
      }
    }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      const novel = await prisma.novel.create({
        data: {
          userId: context.userId,
          title: input.title,
          description: input.description,
          coverUrl: input.coverUrl,
          status: input.status as any,
          type: input.type as any,
          novelTags: {
            create: input.tagIds.map(tagId => ({
              tagId
            }))
          }
        },
        include: {
          author: true,
          chapters: true,
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      })

      // Update tag counts
      await prisma.tag.updateMany({
        where: { id: { in: input.tagIds } },
        data: { novelsCount: { increment: 1 } }
      })

      return novel
    },

    updateNovel: async (_: unknown, { id, input }: {
      id: bigint
      input: {
        title: string
        description?: string
        coverUrl?: string
        status: string
        type: string
        tagIds: bigint[]
      }
    }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      // Check ownership
      const existingNovel = await prisma.novel.findUnique({
        where: { id },
        include: { novelTags: true }
      })

      if (!existingNovel || existingNovel.userId !== context.userId) {
        throw new Error('Novel not found or access denied')
      }

      // Remove old tag associations
      await prisma.novelTag.deleteMany({
        where: { novelId: id }
      })

      // Update tag counts (decrement old tags)
      const oldTagIds = existingNovel.novelTags.map(nt => nt.tagId)
      await prisma.tag.updateMany({
        where: { id: { in: oldTagIds } },
        data: { novelsCount: { decrement: 1 } }
      })

      const novel = await prisma.novel.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          coverUrl: input.coverUrl,
          status: input.status as any,
          type: input.type as any,
          novelTags: {
            create: input.tagIds.map(tagId => ({
              tagId
            }))
          }
        },
        include: {
          author: true,
          chapters: true,
          novelTags: {
            include: { tag: true }
          },
          bookmarks: true,
          ratings: true,
          rankings: true,
        },
      })

      // Update tag counts (increment new tags)
      await prisma.tag.updateMany({
        where: { id: { in: input.tagIds } },
        data: { novelsCount: { increment: 1 } }
      })

      return novel
    },

    deleteNovel: async (_: unknown, { id }: { id: bigint }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      const novel = await prisma.novel.findUnique({
        where: { id },
        include: { novelTags: true }
      })

      if (!novel || novel.userId !== context.userId) {
        throw new Error('Novel not found or access denied')
      }

      // Update tag counts
      const tagIds = novel.novelTags.map(nt => nt.tagId)
      await prisma.tag.updateMany({
        where: { id: { in: tagIds } },
        data: { novelsCount: { decrement: 1 } }
      })

      await prisma.novel.delete({
        where: { id }
      })

      return true
    },

    // Chapter mutations
    createChapter: async (_: unknown, { input }: {
      input: {
        novelId: bigint
        title: string
        content: string
        number: number
      }
    }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      // Check novel ownership
      const novel = await prisma.novel.findUnique({
        where: { id: input.novelId }
      })

      if (!novel || novel.userId !== context.userId) {
        throw new Error('Novel not found or access denied')
      }

      const chapter = await prisma.chapter.create({
        data: input,
        include: { novel: true },
      })

      // Update novel's last chapter date
      await prisma.novel.update({
        where: { id: input.novelId },
        data: { lastChapterAt: new Date() }
      })

      return chapter
    },

    updateChapter: async (_: unknown, { id, input }: {
      id: bigint
      input: {
        novelId: bigint
        title: string
        content: string
        number: number
      }
    }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      // Check ownership through novel
      const chapter = await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true }
      })

      if (!chapter || chapter.novel.userId !== context.userId) {
        throw new Error('Chapter not found or access denied')
      }

      return await prisma.chapter.update({
        where: { id },
        data: input,
        include: { novel: true },
      })
    },

    deleteChapter: async (_: unknown, { id }: { id: bigint }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      const chapter = await prisma.chapter.findUnique({
        where: { id },
        include: { novel: true }
      })

      if (!chapter || chapter.novel.userId !== context.userId) {
        throw new Error('Chapter not found or access denied')
      }

      await prisma.chapter.delete({
        where: { id }
      })

      return true
    },

    // Bookmark mutations
    addBookmark: async (_: unknown, { novelId }: { novelId: bigint }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      const bookmark = await prisma.bookmark.create({
        data: {
          userId: context.userId,
          novelId,
        },
        include: {
          user: true,
          novel: true,
        },
      })

      // Update novel bookmark count
      await prisma.novel.update({
        where: { id: novelId },
        data: { bookmarksCount: { increment: 1 } }
      })

      return bookmark
    },

    removeBookmark: async (_: unknown, { novelId }: { novelId: bigint }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      const deleted = await prisma.bookmark.delete({
        where: {
          userId_novelId: {
            userId: context.userId,
            novelId,
          }
        }
      })

      if (deleted) {
        // Update novel bookmark count
        await prisma.novel.update({
          where: { id: novelId },
          data: { bookmarksCount: { decrement: 1 } }
        })
      }

      return !!deleted
    },

    // Rating mutations
    rateNovel: async (_: unknown, { novelId, score }: {
      novelId: bigint
      score: number
    }, context: { userId?: bigint }) => {
      if (!context.userId) {
        throw new Error('Authentication required')
      }

      if (score < 1 || score > 5) {
        throw new Error('Score must be between 1 and 5')
      }

      const rating = await prisma.rating.upsert({
        where: {
          userId_novelId: {
            userId: context.userId,
            novelId,
          }
        },
        create: {
          userId: context.userId,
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
      })

      // Recalculate novel rating average
      const ratings = await prisma.rating.findMany({
        where: { novelId }
      })

      const avgRating = ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length

      await prisma.novel.update({
        where: { id: novelId },
        data: {
          ratingAvg: avgRating,
          ratingsCount: ratings.length,
        }
      })

      return rating
    },
  },

  // Field resolvers
  Novel: {
    tags: async (parent: any) => {
      const novelTags = await prisma.novelTag.findMany({
        where: { novelId: parent.id },
        include: { tag: true }
      })
      return novelTags.map(nt => nt.tag)
    },
  },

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
                include: { tag: true }
              },
              bookmarks: true,
              ratings: true,
              rankings: true,
            }
          }
        }
      })
      return novelTags.map(nt => nt.novel)
    },
  },
}
