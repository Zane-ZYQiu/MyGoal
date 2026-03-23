import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").notNull().default("#6366f1"),
  icon: text("icon").default("📋"),
  status: text("status", { enum: ["active", "archived", "completed"] })
    .notNull()
    .default("active"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status", {
    enum: ["pending", "in_progress", "done", "skipped"],
  })
    .notNull()
    .default("pending"),
  priority: text("priority", { enum: ["low", "medium", "high"] })
    .notNull()
    .default("medium"),
  scheduledDate: text("scheduled_date"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  isRecurring: integer("is_recurring", { mode: "boolean" })
    .notNull()
    .default(false),
  recurrenceRule: text("recurrence_rule"),
  sortOrder: integer("sort_order").notNull().default(0),
  source: text("source", { enum: ["manual", "ai_generated"] })
    .notNull()
    .default("manual"),
  aiPlanId: text("ai_plan_id").references(() => aiPlans.id, {
    onDelete: "set null",
  }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const aiPlans = sqliteTable("ai_plans", {
  id: text("id").primaryKey(),
  projectId: text("project_id").references(() => projects.id, {
    onDelete: "set null",
  }),
  prompt: text("prompt").notNull(),
  model: text("model").notNull(),
  rawResponse: text("raw_response").notNull(),
  taskCount: integer("task_count").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const taskCompletions = sqliteTable("task_completions", {
  id: text("id").primaryKey(),
  taskId: text("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  completedDate: text("completed_date").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// Relations
export const projectsRelations = relations(projects, ({ many }) => ({
  tasks: many(tasks),
  aiPlans: many(aiPlans),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  aiPlan: one(aiPlans, {
    fields: [tasks.aiPlanId],
    references: [aiPlans.id],
  }),
  completions: many(taskCompletions),
}));

export const aiPlansRelations = relations(aiPlans, ({ one, many }) => ({
  project: one(projects, {
    fields: [aiPlans.projectId],
    references: [projects.id],
  }),
  tasks: many(tasks),
}));

export const taskCompletionsRelations = relations(taskCompletions, ({ one }) => ({
  task: one(tasks, {
    fields: [taskCompletions.taskId],
    references: [tasks.id],
  }),
}));
