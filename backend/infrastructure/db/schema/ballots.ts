import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const annualBallots = sqliteTable(
  "annual_ballots",
  {
    year: integer("year").notNull(),
    voterId: text("voter_id").notNull(),
    choices: text("choices", { mode: "json" }).$type<number[]>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.year, t.voterId] })],
);
