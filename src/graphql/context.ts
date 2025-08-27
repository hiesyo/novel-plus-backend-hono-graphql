import { Context } from "hono";

// GraphQL Context型定義
export interface GraphQLContext {
  honoContext: Context;
  userId: string | undefined; // stringに変更でより扱いやすく
}

// ユーティリティ関数: userIdをBigIntに安全に変換
export function parseUserIdToBigInt(userId: string | undefined): bigint {
  if (!userId) {
    throw new Error("Authentication required");
  }
  
  try {
    return BigInt(userId);
  } catch (error) {
    throw new Error("Invalid user ID format");
  }
}
