import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { createYoga } from "graphql-yoga";
import { typeDefs } from "@/graphql/types";
import { resolvers } from "@/graphql/resolvers";
import { authMiddleware } from "@/middleware/auth";
import { novelRoutes } from "@/routes/novels";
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

// 認証ミドルウェア
app.use("*", authMiddleware);

// GraphQL Yoga設定
const yoga = createYoga({
  schema: {
    typeDefs,
    resolvers,
  } as any,
  context: ({ request }) => {
    // Honoのコンテキストからユーザー情報を取得
    const authHeader = request.headers.get("Authorization");
    let userId: bigint | undefined;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      try {
        const jwt = require("jsonwebtoken");
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
          userId: string;
        };
        userId = BigInt(decoded.userId);
      } catch (error) {
        // Token is invalid, userId remains undefined
      }
    }

    return { userId };
  },
  graphiql: process.env.NODE_ENV === "development",
  introspection: process.env.GRAPHQL_INTROSPECTION === "true",
});

// REST APIルート
app.route("/api/v1/novel", novelRoutes);

// GraphQLエンドポイント
app.all("/graphql", async (c) => {
  const response = await yoga.handleRequest(c.req.raw, {});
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
    message: "Novel Plus Backend API with GraphQL & REST",
    endpoints: {
      graphql: "/graphql",
      rest: {
        novels: "/api/v1/novel/list",
        novel_detail: "/api/v1/novel/:id"
      },
      health: "/health",
    },
    version: "1.0.0",
  });
});

const port = parseInt(process.env.PORT || "8080");

console.log(`Starting server on port ${port}`);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`🚀 Server running at http://localhost:${info.port}`);
    console.log(`📊 GraphQL endpoint: http://localhost:${info.port}/graphql`);
    console.log(`📚 REST API novels: http://localhost:${info.port}/api/v1/novel/list`);
    if (process.env.NODE_ENV === "development") {
      console.log(
        `🎮 GraphQL Playground: http://localhost:${info.port}/graphql`
      );
    }
  }
);
