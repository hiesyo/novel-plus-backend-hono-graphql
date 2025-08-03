import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data
  await prisma.ranking.deleteMany()
  await prisma.novelView.deleteMany()
  await prisma.rating.deleteMany()
  await prisma.bookmark.deleteMany()
  await prisma.novelTag.deleteMany()
  await prisma.chapter.deleteMany()
  await prisma.novel.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.user.deleteMany()

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@example.com',
        passwordHash: await bcrypt.hash('password123', 10),
        displayName: '管理者',
        profile: 'サイト管理者です。',
      },
    }),
    prisma.user.create({
      data: {
        username: 'author1',
        email: 'author1@example.com',
        passwordHash: await bcrypt.hash('password123', 10),
        displayName: '作者1',
        profile: 'ファンタジー小説を中心に執筆しています。',
      },
    }),
    prisma.user.create({
      data: {
        username: 'author2',
        email: 'author2@example.com',
        passwordHash: await bcrypt.hash('password123', 10),
        displayName: '作者2',
        profile: '恋愛小説が得意です。',
      },
    }),
  ])

  console.log('✅ Users created')

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({
      data: {
        name: 'ファンタジー',
        category: 'GENRE',
      },
    }),
    prisma.tag.create({
      data: {
        name: '恋愛',
        category: 'GENRE',
      },
    }),
    prisma.tag.create({
      data: {
        name: 'SF',
        category: 'GENRE',
      },
    }),
    prisma.tag.create({
      data: {
        name: '冒険',
        category: 'KEYWORD',
      },
    }),
    prisma.tag.create({
      data: {
        name: '学園',
        category: 'KEYWORD',
      },
    }),
    prisma.tag.create({
      data: {
        name: '異世界',
        category: 'KEYWORD',
      },
    }),
  ])

  console.log('✅ Tags created')

  // Create novels
  const novels = await Promise.all([
    prisma.novel.create({
      data: {
        userId: users[1].id,
        title: '異世界転生記',
        description: '普通の高校生が異世界に転生して冒険する物語',
        status: 'ONGOING',
        type: 'LONG_STORY',
        viewsCount: 1500,
        bookmarksCount: 85,
        ratingAvg: 4.2,
        ratingsCount: 45,
        novelTags: {
          create: [
            { tagId: tags[0].id }, // ファンタジー
            { tagId: tags[3].id }, // 冒険
            { tagId: tags[5].id }, // 異世界
          ],
        },
      },
    }),
    prisma.novel.create({
      data: {
        userId: users[2].id,
        title: '青春恋愛物語',
        description: '高校生の甘酸っぱい恋愛を描いた青春小説',
        status: 'COMPLETED',
        type: 'MEDIUM_STORY',
        viewsCount: 980,
        bookmarksCount: 67,
        ratingAvg: 3.8,
        ratingsCount: 32,
        novelTags: {
          create: [
            { tagId: tags[1].id }, // 恋愛
            { tagId: tags[4].id }, // 学園
          ],
        },
      },
    }),
    prisma.novel.create({
      data: {
        userId: users[1].id,
        title: '未来からの使者',
        description: 'タイムトラベルをテーマにしたSF小説',
        status: 'ONGOING',
        type: 'LONG_STORY',
        viewsCount: 750,
        bookmarksCount: 42,
        ratingAvg: 4.0,
        ratingsCount: 28,
        novelTags: {
          create: [
            { tagId: tags[2].id }, // SF
            { tagId: tags[3].id }, // 冒険
          ],
        },
      },
    }),
  ])

  console.log('✅ Novels created')

  // Create chapters
  const chapters = await Promise.all([
    // 異世界転生記の章
    prisma.chapter.create({
      data: {
        novelId: novels[0].id,
        title: '第1章 転生',
        content: 'ある日、主人公は交通事故に遭い、気がつくと異世界にいた...',
        number: 1,
      },
    }),
    prisma.chapter.create({
      data: {
        novelId: novels[0].id,
        title: '第2章 冒険の始まり',
        content: '異世界での生活に慣れ始めた主人公は、冒険者ギルドに向かった...',
        number: 2,
      },
    }),
    // 青春恋愛物語の章
    prisma.chapter.create({
      data: {
        novelId: novels[1].id,
        title: '第1章 出会い',
        content: '新学期、転校生との出会いが主人公の日常を変えていく...',
        number: 1,
      },
    }),
    prisma.chapter.create({
      data: {
        novelId: novels[1].id,
        title: '第2章 文化祭',
        content: '文化祭の準備を通して、二人の距離が縮まっていく...',
        number: 2,
      },
    }),
    // 未来からの使者の章
    prisma.chapter.create({
      data: {
        novelId: novels[2].id,
        title: '第1章 謎の装置',
        content: '研究室で発見された謎の装置から、未来人が現れた...',
        number: 1,
      },
    }),
  ])

  console.log('✅ Chapters created')

  // Create notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        category: 'SYSTEM',
        title: 'サービス開始のお知らせ',
        content: '小説共有プラットフォームがオープンしました！',
        publishedAt: new Date(),
      },
    }),
    prisma.notification.create({
      data: {
        category: 'UPDATE',
        title: '新機能追加のお知らせ',
        content: 'GraphQL APIが利用可能になりました。',
        publishedAt: new Date(),
      },
    }),
  ])

  console.log('✅ Notifications created')

  // Create bookmarks
  await Promise.all([
    prisma.bookmark.create({
      data: {
        userId: users[0].id,
        novelId: novels[0].id,
      },
    }),
    prisma.bookmark.create({
      data: {
        userId: users[0].id,
        novelId: novels[1].id,
      },
    }),
  ])

  console.log('✅ Bookmarks created')

  // Create ratings
  await Promise.all([
    prisma.rating.create({
      data: {
        userId: users[0].id,
        novelId: novels[0].id,
        score: 5,
      },
    }),
    prisma.rating.create({
      data: {
        userId: users[0].id,
        novelId: novels[1].id,
        score: 4,
      },
    }),
    prisma.rating.create({
      data: {
        userId: users[2].id,
        novelId: novels[0].id,
        score: 4,
      },
    }),
  ])

  console.log('✅ Ratings created')

  // Update tag counts
  await prisma.tag.updateMany({
    where: { id: tags[0].id },
    data: { novelsCount: 1 }, // ファンタジー
  })
  await prisma.tag.updateMany({
    where: { id: tags[1].id },
    data: { novelsCount: 1 }, // 恋愛
  })
  await prisma.tag.updateMany({
    where: { id: tags[2].id },
    data: { novelsCount: 1 }, // SF
  })
  await prisma.tag.updateMany({
    where: { id: tags[3].id },
    data: { novelsCount: 2 }, // 冒険
  })
  await prisma.tag.updateMany({
    where: { id: tags[4].id },
    data: { novelsCount: 1 }, // 学園
  })
  await prisma.tag.updateMany({
    where: { id: tags[5].id },
    data: { novelsCount: 1 }, // 異世界
  })

  console.log('✅ Tag counts updated')

  console.log('🎉 Database seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
