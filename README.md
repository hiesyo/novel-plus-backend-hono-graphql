# Novel Plus Backend (Hono + Prisma + GraphQL)

小説共有プラットフォームのバックエンド API（GraphQL 版）

## 技術スタック

- **Hono.js**: 高速な Web フレームワーク
- **Prisma**: タイプセーフな ORM
- **GraphQL Yoga**: GraphQL サーバー
- **PostgreSQL**: データベース
- **TypeScript**: 型安全な開発
- **JWT**: 認証

## 開発環境構築

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env`ファイルを作成し、以下の環境変数を設定してください：

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/novel_plus_graphql?schema=public"
PORT=8080
NODE_ENV=development
JWT_SECRET="your_jwt_secret_key_here"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3000"
GRAPHQL_INTROSPECTION=true
GRAPHQL_PLAYGROUND=true
```

### 3. データベースのセットアップ

```bash
# Prismaクライアントの生成
npm run db:generate

# データベースマイグレーション
npm run db:migrate

# シードデータの投入
npm run db:seed
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

サーバーが起動すると以下のエンドポイントが利用可能になります：

- **GraphQL API**: http://localhost:8080/graphql
- **GraphQL Playground**: http://localhost:8080/graphql（開発環境のみ）
- **ヘルスチェック**: http://localhost:8080/health

## Docker での起動

```bash
# novel-plus-dockerディレクトリから
docker-compose up -d
```

## API 仕様

### GraphQL Schema

#### 主要なクエリ

```graphql
# 小説一覧取得
query {
  novels(limit: 10, offset: 0) {
    id
    title
    description
    author {
      username
      displayName
    }
    tags {
      name
      category
    }
    viewsCount
    bookmarksCount
    ratingAvg
  }
}

# 小説詳細取得
query {
  novel(id: "1") {
    id
    title
    description
    status
    type
    author {
      username
      displayName
    }
    chapters {
      id
      title
      number
    }
    tags {
      name
      category
    }
  }
}

# 人気小説取得
query {
  popularNovels(limit: 5) {
    id
    title
    viewsCount
    bookmarksCount
    ratingAvg
  }
}
```

#### 主要なミューテーション

```graphql
# ユーザー登録
mutation {
  register(
    input: {
      username: "testuser"
      email: "test@example.com"
      password: "password123"
      displayName: "テストユーザー"
    }
  ) {
    token
    user {
      id
      username
      email
    }
  }
}

# ログイン
mutation {
  login(input: { email: "test@example.com", password: "password123" }) {
    token
    user {
      id
      username
      email
    }
  }
}

# 小説作成
mutation {
  createNovel(
    input: {
      title: "新しい小説"
      description: "小説の説明"
      status: ONGOING
      type: LONG_STORY
      tagIds: ["1", "2"]
    }
  ) {
    id
    title
    author {
      username
    }
  }
}

# ブックマーク追加
mutation {
  addBookmark(novelId: "1") {
    userId
    novelId
    createdAt
  }
}

# 評価
mutation {
  rateNovel(novelId: "1", score: 5) {
    id
    score
    user {
      username
    }
  }
}
```

### 認証

JWT トークンを使用した認証システム。

```bash
# ヘッダーに以下を追加
Authorization: Bearer <JWT_TOKEN>
```

## データベーススキーマ

### 主要なテーブル

- **users**: ユーザー情報
- **novels**: 小説情報
- **chapters**: 章情報
- **tags**: タグ情報
- **novel_tags**: 小説とタグの関連
- **bookmarks**: ブックマーク
- **ratings**: 評価
- **notifications**: お知らせ
- **novel_views**: 閲覧履歴
- **rankings**: ランキング

## スクリプト

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 本番サーバー起動
npm start

# Prismaスタジオ起動
npm run db:studio

# データベースリセット
npm run db:migrate

# Prismaクライアント生成
npm run db:generate

# シードデータ投入
npm run db:seed

# TypeScriptチェック
npm run type-check

# ESLint実行
npm run lint
npm run lint:fix
```

## ディレクトリ構造

```
src/
├── graphql/
│   ├── types/          # GraphQLスキーマ定義
│   └── resolvers/      # GraphQLリゾルバー
├── lib/
│   └── prisma.ts       # Prismaクライアント
├── middleware/
│   └── auth.ts         # 認証ミドルウェア
├── services/           # ビジネスロジック
├── index.ts            # メインサーバーファイル
└── seed.ts             # シードデータ
```

## 開発のポイント

1. **型安全性**: Prisma と GraphQL による完全な型安全性
2. **認証**: JWT による認証システム
3. **CORS**: フロントエンドとの連携対応
4. **GraphQL Playground**: 開発環境での API 探索
5. **リアルタイム更新**: カウンター等の自動更新

## トラブルシューティング

### データベース接続エラー

```bash
# PostgreSQLが起動していることを確認
docker-compose ps

# データベースログを確認
docker-compose logs db
```

### Prisma エラー

```bash
# Prismaクライアントを再生成
npm run db:generate

# データベースをリセット
npm run db:migrate
```
