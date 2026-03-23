import type { InferSelectModel } from "drizzle-orm";
import type { projects, tasks, aiPlans, taskCompletions } from "@/db/schema";

export type Project = InferSelectModel<typeof projects>;
export type Task = InferSelectModel<typeof tasks>;
export type AiPlan = InferSelectModel<typeof aiPlans>;
export type TaskCompletion = InferSelectModel<typeof taskCompletions>;

export type ProjectWithTasks = Project & { tasks: Task[] };

export type RecurrenceRule = {
  pattern: "daily" | "weekly" | "custom";
  daysOfWeek?: number[];
  interval?: number;
  endDate?: string;
};

export type TaskStatus = "pending" | "in_progress" | "done" | "skipped";
export type TaskPriority = "low" | "medium" | "high";
export type ProjectStatus = "active" | "archived" | "completed";
