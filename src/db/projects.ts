import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  uniqueIndex,
  index
} from "drizzle-orm/pg-core";

import { companies } from "./company";
import { users } from "./schema"

export const projectStatusEnum = pgEnum(
  "project_status",
  ["ACTIVE", "ARCHIVED","PENDING_DELETION"]
);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, {
        onDelete: "cascade",
      }),

    name: varchar("name", { length: 150 }).notNull(),

    key: varchar("key", { length: 10 }).notNull(),

    inviteCode: varchar("invite_code", { length: 32 }).notNull(),

    description: text("description"),

    status: projectStatusEnum("status")
      .notNull()
      .default("ACTIVE"),

    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
      }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
    
    deletionScheduledAt: timestamp("deletion_at", {
      withTimezone: true,
    })
  },
  (table) => [
    uniqueIndex("projects_company_invite_code_unique").on(
  table.companyId,
  table.inviteCode
),
index("projects_company_status_idx").on(
  table.companyId,
  table.status
),
index("projects_status_deletion_scheduled_idx").on(
  table.status,
  table.deletionScheduledAt
)
  ]
);

export const projectMembers = pgTable(
  "project_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, {
        onDelete: "cascade",
      }),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),

    joinedAt: timestamp("joined_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("project_members_project_user_unique").on(
      table.projectId,
      table.userId
    ),
    index("project_members_user_project_idx").on(
  table.userId,
  table.projectId
)
  ]
);