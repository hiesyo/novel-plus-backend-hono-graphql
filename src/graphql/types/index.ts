export const typeDefs = `
  scalar DateTime
  scalar BigInt

  enum NovelStatus {
    ONGOING
    COMPLETED
  }

  enum NovelType {
    SHORT_STORY
    MEDIUM_STORY
    LONG_STORY
  }

  enum TagCategory {
    GENRE
    KEYWORD
    OTHER
  }

  enum NotificationCategory {
    SYSTEM
    UPDATE
    FOLLOW
    COMMENT
    OTHER
  }

  enum RankingType {
    DAILY
    WEEKLY
    MONTHLY
  }

  enum RankingCategory {
    VIEWS
    BOOKMARKS
    RATING
  }

  type User {
    id: BigInt!
    username: String!
    email: String!
    displayName: String
    profile: String
    createdAt: DateTime!
    updatedAt: DateTime!
    lastLoginAt: DateTime
    novels: [Novel!]!
    bookmarks: [Bookmark!]!
    ratings: [Rating!]!
  }

  type Novel {
    id: BigInt!
    userId: BigInt!
    title: String!
    description: String
    coverUrl: String
    status: NovelStatus!
    type: NovelType!
    viewsCount: Int!
    bookmarksCount: Int!
    ratingAvg: Float
    ratingsCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    lastChapterAt: DateTime
    author: User!
    chapters: [Chapter!]!
    tags: [Tag!]!
    bookmarks: [Bookmark!]!
    ratings: [Rating!]!
    rankings: [Ranking!]!
  }

  type Chapter {
    id: BigInt!
    novelId: BigInt!
    title: String!
    content: String!
    number: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    novel: Novel!
  }

  type Tag {
    id: BigInt!
    name: String!
    category: TagCategory!
    novelsCount: Int!
    createdAt: DateTime!
    novels: [Novel!]!
  }

  type Bookmark {
    userId: BigInt!
    novelId: BigInt!
    createdAt: DateTime!
    user: User!
    novel: Novel!
  }

  type Rating {
    id: BigInt!
    userId: BigInt!
    novelId: BigInt!
    score: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    user: User!
    novel: Novel!
  }

  type Notification {
    id: BigInt!
    category: NotificationCategory!
    title: String!
    content: String!
    link: String
    publishedAt: DateTime!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Ranking {
    id: BigInt!
    novelId: BigInt!
    type: RankingType!
    category: RankingCategory!
    rank: Int!
    score: Int!
    calculatedAt: DateTime!
    novel: Novel!
  }

  # Input Types
  input UserCreateInput {
    username: String!
    email: String!
    password: String!
    displayName: String
    profile: String
  }

  input NovelCreateInput {
    title: String!
    description: String
    coverUrl: String
    status: NovelStatus!
    type: NovelType!
    tagIds: [BigInt!]!
  }

  input ChapterCreateInput {
    novelId: BigInt!
    title: String!
    content: String!
    number: Int!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  # Response Types
  type AuthResponse {
    token: String!
    user: User!
  }

  type MockDataResponse {
    success: Boolean!
    message: String!
    data: MockDataResult
  }

  type MockDataResult {
    tags: [MockTag!]
    user: MockUser
  }

  type MockTag {
    id: String!
    name: String!
  }

  type MockUser {
    id: String!
    username: String!
    email: String!
  }

  type NovelPaginationResult {
    novels: [Novel!]!
    pagination: PaginationInfo!
  }

  type PaginationInfo {
    currentPage: Int!
    perPage: Int!
    totalCount: Int!
    totalPages: Int!
    hasNext: Boolean!
    hasPrev: Boolean!
  }

  type Query {
    # User queries
    users: [User!]!
    user(id: BigInt!): User
    userByUsername(username: String!): User

    # Novel queries
    novels(
      limit: Int = 20
      offset: Int = 0
      page: Int = 1
      status: NovelStatus
      type: NovelType
      tagIds: [BigInt!]
      search: String
      tag: String
      sort: String = "updated_at"
      order: String = "desc"
    ): [Novel!]!
    
    novelsWithPagination(
      page: Int = 1
      limit: Int = 10
      status: NovelStatus
      type: NovelType
      tag: String
      sort: String = "updated_at"
      order: String = "desc"
    ): NovelPaginationResult!
    
    novel(id: BigInt!): Novel
    popularNovels(limit: Int = 10): [Novel!]!
    recentNovels(limit: Int = 10): [Novel!]!

    # Chapter queries
    chapters(novelId: BigInt!): [Chapter!]!
    chapter(id: BigInt!): Chapter

    # Tag queries
    tags: [Tag!]!
    tag(id: BigInt!): Tag
    popularTags(limit: Int = 20): [Tag!]!

    # Ranking queries
    rankings(
      type: RankingType!
      category: RankingCategory!
      limit: Int = 20
    ): [Ranking!]!

    # Notification queries
    notifications(limit: Int = 20, offset: Int = 0): [Notification!]!
  }

  type Mutation {
    # Development/Test mutations
    createMockData: MockDataResponse!
    createSimpleNovel(title: String!, description: String): Novel!

    # Auth mutations
    register(input: UserCreateInput!): AuthResponse!
    login(input: LoginInput!): AuthResponse!

    # Novel mutations
    createNovel(input: NovelCreateInput!): Novel!
    updateNovel(id: BigInt!, input: NovelCreateInput!): Novel!
    deleteNovel(id: BigInt!): Boolean!

    # Chapter mutations
    createChapter(input: ChapterCreateInput!): Chapter!
    updateChapter(id: BigInt!, input: ChapterCreateInput!): Chapter!
    deleteChapter(id: BigInt!): Boolean!

    # Bookmark mutations
    addBookmark(novelId: BigInt!): Bookmark!
    removeBookmark(novelId: BigInt!): Boolean!

    # Rating mutations
    rateNovel(novelId: BigInt!, score: Int!): Rating!
  }
`
