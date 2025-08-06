import { Hono } from "hono";

const novelRoutes = new Hono();

// モックデータ
const mockNovels = [
  {
    id: 1,
    title: "異世界転生から始める魔法使い",
    description: "平凡なサラリーマンが異世界に転生し、強大な魔法使いとして第二の人生を歩む物語。新たな世界で仲間と出会い、困難に立ち向かっていく。",
    cover_url: "https://example.com/covers/novel1.jpg",
    status: "連載中",
    type: "長編",
    views_count: 15420,
    bookmarks_count: 892,
    rating_avg: 4.5,
    ratings_count: 156,
    created_at: "2024-01-15T10:30:00Z",
    updated_at: "2024-08-01T14:20:00Z",
    last_chapter_at: "2024-08-01T14:20:00Z",
    user: {
      id: 1,
      username: "fantasy_writer",
      display_name: "ファンタジー作家"
    },
    tags: [
      { id: 1, name: "異世界転生", category: "ジャンル" },
      { id: 2, name: "魔法", category: "キーワード" },
      { id: 3, name: "冒険", category: "キーワード" }
    ],
    chapters_count: 45
  },
  {
    id: 2,
    title: "青春恋愛小説～桜舞い散る季節に～",
    description: "高校生の恋愛を描いた青春小説。桜の季節に出会った二人の甘くほろ苦い恋愛模様を丁寧に描写。",
    cover_url: "https://example.com/covers/novel2.jpg",
    status: "完結済",
    type: "中編",
    views_count: 8350,
    bookmarks_count: 234,
    rating_avg: 4.2,
    ratings_count: 89,
    created_at: "2024-03-10T09:15:00Z",
    updated_at: "2024-07-15T16:45:00Z",
    last_chapter_at: "2024-07-15T16:45:00Z",
    user: {
      id: 2,
      username: "youth_novelist",
      display_name: "青春作家"
    },
    tags: [
      { id: 4, name: "恋愛", category: "ジャンル" },
      { id: 5, name: "学園", category: "キーワード" },
      { id: 6, name: "青春", category: "キーワード" }
    ],
    chapters_count: 12
  },
  {
    id: 3,
    title: "SF未来都市の謎を追え",
    description: "2050年の未来都市を舞台にしたSF推理小説。AI技術が発達した社会で起こる不可解な事件を追う刑事の物語。",
    cover_url: "https://example.com/covers/novel3.jpg",
    status: "連載中",
    type: "長編",
    views_count: 12100,
    bookmarks_count: 567,
    rating_avg: 4.7,
    ratings_count: 203,
    created_at: "2024-02-20T15:00:00Z",
    updated_at: "2024-08-05T11:30:00Z",
    last_chapter_at: "2024-08-05T11:30:00Z",
    user: {
      id: 3,
      username: "sf_mystery",
      display_name: "SF推理作家"
    },
    tags: [
      { id: 7, name: "SF", category: "ジャンル" },
      { id: 8, name: "推理", category: "ジャンル" },
      { id: 9, name: "未来", category: "キーワード" },
      { id: 10, name: "AI", category: "キーワード" }
    ],
    chapters_count: 28
  },
  {
    id: 4,
    title: "歴史ファンタジー～戦国の風雲児～",
    description: "戦国時代を舞台にしたファンタジー小説。史実に魔法要素を加えた独特の世界観で描く武将たちの戦い。",
    cover_url: "https://example.com/covers/novel4.jpg",
    status: "連載中",
    type: "長編",
    views_count: 9800,
    bookmarks_count: 445,
    rating_avg: 4.3,
    ratings_count: 124,
    created_at: "2024-04-05T13:20:00Z",
    updated_at: "2024-08-03T09:10:00Z",
    last_chapter_at: "2024-08-03T09:10:00Z",
    user: {
      id: 4,
      username: "historical_fantasy",
      display_name: "歴史ファンタジー作家"
    },
    tags: [
      { id: 11, name: "歴史", category: "ジャンル" },
      { id: 12, name: "ファンタジー", category: "ジャンル" },
      { id: 13, name: "戦国時代", category: "キーワード" },
      { id: 14, name: "魔法", category: "キーワード" }
    ],
    chapters_count: 22
  },
  {
    id: 5,
    title: "現代ホラー～呪われたアパート～",
    description: "現代を舞台にしたホラー小説。古いアパートに引っ越してきた主人公が体験する恐怖の日々。",
    cover_url: "https://example.com/covers/novel5.jpg",
    status: "完結済",
    type: "短編",
    views_count: 6200,
    bookmarks_count: 189,
    rating_avg: 4.0,
    ratings_count: 67,
    created_at: "2024-05-12T20:45:00Z",
    updated_at: "2024-06-20T18:30:00Z",
    last_chapter_at: "2024-06-20T18:30:00Z",
    user: {
      id: 5,
      username: "horror_writer",
      display_name: "ホラー作家"
    },
    tags: [
      { id: 15, name: "ホラー", category: "ジャンル" },
      { id: 16, name: "現代", category: "キーワード" },
      { id: 17, name: "怪談", category: "キーワード" }
    ],
    chapters_count: 8
  }
];

// 小説一覧取得エンドポイント
novelRoutes.get("/list", async (c) => {
  try {
    // クエリパラメータの取得
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '10');
    const sort = c.req.query('sort') || 'updated_at'; // updated_at, views_count, rating_avg, created_at
    const order = c.req.query('order') || 'desc'; // asc, desc
    const status = c.req.query('status'); // 連載中, 完結済
    const type = c.req.query('type'); // 短編, 中編, 長編
    const tag = c.req.query('tag'); // タグでのフィルタリング

    // フィルタリング
    let filteredNovels = [...mockNovels];

    if (status) {
      filteredNovels = filteredNovels.filter(novel => novel.status === status);
    }

    if (type) {
      filteredNovels = filteredNovels.filter(novel => novel.type === type);
    }

    if (tag) {
      filteredNovels = filteredNovels.filter(novel => 
        novel.tags.some(t => t.name === tag)
      );
    }

    // ソート
    filteredNovels.sort((a, b) => {
      let aValue, bValue;
      
      switch (sort) {
        case 'views_count':
          aValue = a.views_count;
          bValue = b.views_count;
          break;
        case 'rating_avg':
          aValue = a.rating_avg;
          bValue = b.rating_avg;
          break;
        case 'bookmarks_count':
          aValue = a.bookmarks_count;
          bValue = b.bookmarks_count;
          break;
        case 'created_at':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        default: // updated_at
          aValue = new Date(a.updated_at).getTime();
          bValue = new Date(b.updated_at).getTime();
      }

      if (order === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    // ページネーション
    const offset = (page - 1) * limit;
    const paginatedNovels = filteredNovels.slice(offset, offset + limit);
    const totalCount = filteredNovels.length;
    const totalPages = Math.ceil(totalCount / limit);

    return c.json({
      success: true,
      data: {
        novels: paginatedNovels,
        pagination: {
          current_page: page,
          per_page: limit,
          total_count: totalCount,
          total_pages: totalPages,
          has_next: page < totalPages,
          has_prev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error in novels list endpoint:', error);
    return c.json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'サーバーエラーが発生しました'
      }
    }, 500);
  }
});

// 小説詳細取得エンドポイント（今後実装予定）
novelRoutes.get("/:id", async (c) => {
  const id = parseInt(c.req.param('id'));
  const novel = mockNovels.find(n => n.id === id);
  
  if (!novel) {
    return c.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: '指定された小説が見つかりません'
      }
    }, 404);
  }

  return c.json({
    success: true,
    data: novel
  });
});

export { novelRoutes };
