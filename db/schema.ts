import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const dailyVocabulary = sqliteTable("daily_vocabulary", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  cefrLevel: text("cefr_level").notNull(),
  position: integer("position").notNull(),
  word: text("word").notNull(),
  kk: text("kk").notNull(),
  zh: text("zh").notNull(),
  opposite: text("opposite").notNull(),
  oppositeKk: text("opposite_kk").notNull(),
  oppositeZh: text("opposite_zh").notNull(),
  example: text("example").notNull(),
  exampleZh: text("example_zh").notNull(),
  tag: text("tag").notNull(),
  sourceUrl: text("source_url").notNull(),
}, (table) => [
  uniqueIndex("daily_vocabulary_date_level_position_unique").on(
    table.date,
    table.cefrLevel,
    table.position,
  ),
]);
