import { mergeResolvers } from "@graphql-tools/merge";
import { scalarResolvers } from "./scalars";
import { authResolvers } from "./auth";
import { userResolvers } from "./user";
import { novelResolvers } from "./novel";
import { chapterResolvers } from "./chapter";
import { tagResolvers } from "./tag";
import { bookmarkResolvers } from "./bookmark";
import { ratingResolvers } from "./rating";
import { rankingResolvers } from "./ranking";
import { notificationResolvers } from "./notification";
import { devResolvers } from "./dev";

// 全てのresolversをマージして統合
export const resolvers = mergeResolvers([
  scalarResolvers,
  authResolvers,
  userResolvers,
  novelResolvers,
  chapterResolvers,
  tagResolvers,
  bookmarkResolvers,
  ratingResolvers,
  rankingResolvers,
  notificationResolvers,
  devResolvers,
]);
