# Novel Plus GraphQL API - サンプルクエリ集

このファイルには、Novel Plus GraphQL APIの基本的な使用例を示すサンプルクエリが含まれています。

## 🚀 初回セットアップ

### 1. モックデータ作成
```graphql
mutation CreateMockData {
  createMockData {
    success
    message
    data
  }
}
```

## 📚 小説関連クエリ

### 1. 小説一覧取得（基本）
```graphql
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
```

### 2. フィルタリング付き小説一覧
```graphql
query GetNovelsWithFilters {
  novels(
    limit: 5
    page: 1
    status: "ONGOING"
    sort: "views_count"
    order: "desc"
    search: "冒険"
  ) {
    id
    title
    description
    status
    viewsCount
    bookmarksCount
    ratingAvg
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
```

### 3. タグで絞り込み
```graphql
query GetNovelsByTag {
  novels(
    tag: "ファンタジー"
    limit: 10
    sort: "rating_avg"
    order: "desc"
  ) {
    id
    title
    description
    ratingAvg
    author {
      username
    }
    tags {
      name
    }
  }
}
```

### 4. ページネーション付き小説一覧
```graphql
query GetNovelsWithPagination {
  novelsWithPagination(
    page: 1
    limit: 5
    sort: "views_count"
    order: "desc"
  ) {
    novels {
      id
      title
      description
      viewsCount
      bookmarksCount
      author {
        username
      }
    }
    pagination {
      currentPage
      perPage
      totalCount
      totalPages
      hasNext
      hasPrev
    }
  }
}
```

### 5. 特定の小説詳細取得
```graphql
query GetNovel($id: BigInt!) {
  novel(id: $id) {
    id
    title
    description
    coverUrl
    status
    type
    viewsCount
    bookmarksCount
    ratingAvg
    ratingsCount
    createdAt
    updatedAt
    lastChapterAt
    author {
      id
      username
      displayName
      profile
    }
    chapters {
      id
      title
      number
      createdAt
    }
    tags {
      id
      name
      category
    }
  }
}
```

### 6. 人気小説取得
```graphql
query GetPopularNovels {
  popularNovels(limit: 10) {
    id
    title
    description
    viewsCount
    bookmarksCount
    ratingAvg
    author {
      username
      displayName
    }
    tags {
      name
    }
  }
}
```

### 7. 新着小説取得
```graphql
query GetRecentNovels {
  recentNovels(limit: 10) {
    id
    title
    description
    createdAt
    author {
      username
      displayName
    }
    tags {
      name
    }
  }
}
```

## 👤 ユーザー関連クエリ

### 1. ユーザー一覧
```graphql
query GetUsers {
  users {
    id
    username
    displayName
    profile
    createdAt
    novels {
      id
      title
      status
    }
  }
}
```

### 2. 特定ユーザー取得
```graphql
query GetUser($id: BigInt!) {
  user(id: $id) {
    id
    username
    displayName
    profile
    createdAt
    novels {
      id
      title
      description
      status
      viewsCount
    }
    bookmarks {
      novel {
        id
        title
      }
    }
  }
}
```

### 3. ユーザー名で検索
```graphql
query GetUserByUsername($username: String!) {
  userByUsername(username: $username) {
    id
    username
    displayName
    profile
    novels {
      id
      title
      status
    }
  }
}
```

## 📖 章関連クエリ

### 1. 特定小説の章一覧
```graphql
query GetChapters($novelId: BigInt!) {
  chapters(novelId: $novelId) {
    id
    title
    number
    createdAt
    updatedAt
    novel {
      title
    }
  }
}
```

### 2. 特定章の詳細
```graphql
query GetChapter($id: BigInt!) {
  chapter(id: $id) {
    id
    title
    content
    number
    createdAt
    updatedAt
    novel {
      id
      title
      author {
        username
      }
    }
  }
}
```

## 🏷️ タグ関連クエリ

### 1. 全タグ一覧
```graphql
query GetTags {
  tags {
    id
    name
    category
    novelsCount
  }
}
```

### 2. 人気タグ一覧
```graphql
query GetPopularTags {
  popularTags(limit: 20) {
    id
    name
    category
    novelsCount
  }
}
```

## 🎯 Mutation（データ変更）

### 1. ユーザー登録
```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    token
    user {
      id
      username
      email
      displayName
    }
  }
}
```

**Variables:**
```json
{
  "input": {
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "displayName": "テストユーザー"
  }
}
```

### 2. ログイン
```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      username
      email
      displayName
    }
  }
}
```

**Variables:**
```json
{
  "input": {
    "email": "test@example.com",
    "password": "password123"
  }
}
```

### 3. シンプルな小説作成（テスト用）
```graphql
mutation CreateSimpleNovel($title: String!, $description: String) {
  createSimpleNovel(title: $title, description: $description) {
    id
    title
    description
    status
    author {
      username
    }
    tags {
      name
    }
  }
}
```

**Variables:**
```json
{
  "title": "テスト小説",
  "description": "これはテスト用の小説です。"
}
```

## 📊 ランキング・通知

### 1. ランキング取得
```graphql
query GetRankings($type: RankingType!, $category: RankingCategory!) {
  rankings(type: $type, category: $category, limit: 10) {
    rank
    score
    novel {
      id
      title
      viewsCount
      author {
        username
      }
    }
  }
}
```

### 2. 通知一覧
```graphql
query GetNotifications {
  notifications(limit: 10) {
    id
    category
    title
    content
    link
    publishedAt
  }
}
```

## 💡 使用方法

1. GraphQL Playground（http://localhost:8080/graphql）にアクセス
2. 上記のクエリをコピー&ペースト
3. Variables が必要な場合は、下部のVariablesタブに JSON を入力
4. 実行ボタンをクリック

## 🔧 認証が必要なクエリ

以下のクエリは認証トークンが必要です：
- `createSimpleNovel`
- `createNovel`
- `updateNovel`
- `deleteNovel`
- `createChapter`
- `updateChapter`
- `deleteChapter`
- `addBookmark`
- `removeBookmark`
- `rateNovel`

認証トークンは HTTP Headers に設定してください：
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```
