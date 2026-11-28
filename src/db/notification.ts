import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./schema";
import { companies } from "./company";

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    recipientId: uuid("recipient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    actorId: uuid("actor_id")
      .references(() => users.id, { onDelete: "set null" }),

    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),

    type: varchar("type", { length: 80 }).notNull(),

    title: varchar("title", { length: 200 }).notNull(),

    message: text("message").notNull(),

    entityType: varchar("entity_type", { length: 50 }),

    entityId: uuid("entity_id"),

    readAt: timestamp("read_at", { withTimezone: true }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("notifications_recipient_created_idx").on(
      table.recipientId,
      table.createdAt
    ),
    index("notifications_recipient_read_idx").on(
      table.recipientId,
      table.readAt
    ),
  ]
);