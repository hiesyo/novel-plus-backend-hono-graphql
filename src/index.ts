import { serve } from "@hono/node-server";
import { Hono, Context } from "hono";
import { cors } from "hono/cors";
import { createYoga, createSchema } from "graphql-yoga";
import { typeDefs } from "@/graphql/types";
import { resolvers } from "@/graphql/resolvers";
import { authMiddleware } from "@/middleware/auth";
import { GraphQLContext } from "@/graphql/context";
import "dotenv/config";

const app = new Hono();

// CORS設定
app.use(
  "*",
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

// 認証ミドルウェア（GraphQL専用に限定）
app.use("/graphql", authMiddleware);

// デフォルトクエリを定義
const defaultQuery = `# 小説一覧を取得する基本クエリ
query GetNovels {
  novels(limit: 10, sort: "updated_at", order: "desc") {
    id
    title
    description
    status
    type
    viewsCount
    bookmarksCount
    ratingAvg
    createdAt
    author {
      username
      displayName
    }
    tags {
      name
      category
    }
  }
}

# 人気小説を取得
query GetPopularNovels {
  popularNovels(limit: 5) {
    id
    title
    viewsCount
    bookmarksCount
    ratingAvg
    author {
      username
    }
  }
}

# モックデータを作成（初回テスト用）
mutation CreateMockData {
  createMockData {
    success
    message
    data
  }
}`;

// GraphQL Yoga設定
const yoga = createYoga<
  { honoContext: Context },  // Server context type
  GraphQLContext             // User context type
>({
  schema: createSchema({
    typeDefs,
    resolvers,
  }),
  // HonoのContextをGraphQLのContextに渡す
  context: (initialContext): GraphQLContext => {
    const userId = initialContext.honoContext.get("userId") as
      | bigint
      | undefined;
    return { 
      honoContext: initialContext.honoContext,
      userId: userId?.toString() // stringに変換
    };
  },
  // 開発環境でのみGraphiQLを有効化
  graphiql: process.env.NODE_ENV !== 'production' ? {
    defaultQuery,
    title: 'Novel Plus GraphQL API',
  } : false,
});

// GraphQLエンドポイント（メイン機能）
app.all("/graphql", async (c) => {
  const response = await yoga.handleRequest(c.req.raw, { honoContext: c });
  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
});

// ヘルスチェックエンドポイント
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ルートエンドポイント
app.get("/", (c) => {
  return c.json({
    message: "Novel Plus Backend API - GraphQL Only",
    endpoints: {
      graphql: "/graphql",
      health: "/health",
    },
    version: "1.0.0",
    note: "This API uses GraphQL for all data operations. Visit /graphql for the GraphiQL interface.",
  });
});

const port = parseInt(process.env.PORT || "8080");

console.log(`Starting GraphQL-only server on port ${port}`);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`🚀 Server running at http://localhost:${info.port}`);
    console.log(`📊 GraphQL endpoint: http://localhost:${info.port}/graphql`);
    if (process.env.NODE_ENV === "development") {
      console.log(
        `🎮 GraphQL Playground: http://localhost:${info.port}/graphql`
      );
    }
    console.log(`💡 All operations use GraphQL - no REST endpoints`);
  }
);
