"use server";

import { db } from "@/db";
import { tasks, taskCompletions } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";

export async function getTasksByDateRange(startDate: string, endDate: string) {
  return db.query.tasks.findMany({
    where: and(
      gte(tasks.scheduledDate, startDate),
      lte(tasks.scheduledDate, endDate)
    ),
    orderBy: (tasks, { asc }) => [asc(tasks.scheduledDate), asc(tasks.sortOrder)],
  });
}

export async function getTasksByDate(date: string) {
  return db.query.tasks.findMany({
    where: eq(tasks.scheduledDate, date),
    orderBy: (tasks, { asc }) => [asc(tasks.sortOrder)],
  });
}

export async function getTasksByProject(projectId: string) {
  return db.query.tasks.findMany({
    where: eq(tasks.projectId, projectId),
    orderBy: (tasks, { asc }) => [asc(tasks.scheduledDate), asc(tasks.sortOrder)],
  });
}

export async function createTask(data: {
  projectId: string;
  title: string;
  description?: string;
  scheduledDate?: string;
  priority?: "low" | "medium" | "high";
  isRecurring?: boolean;
  recurrenceRule?: string;
  source?: "manual" | "ai_generated";
  aiPlanId?: string;
}) {
  const now = new Date();
  const task = await db
    .insert(tasks)
    .values({
      id: nanoid(),
      projectId: data.projectId,
      title: data.title,
      description: data.description || null,
      scheduledDate: data.scheduledDate || null,
      priority: data.priority || "medium",
      isRecurring: data.isRecurring || false,
      recurrenceRule: data.recurrenceRule || null,
      source: data.source || "manual",
      aiPlanId: data.aiPlanId || null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/calendar");
  return task[0];
}

export async function updateTask(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    status: "pending" | "in_progress" | "done" | "skipped";
    priority: "low" | "medium" | "high";
    scheduledDate: string;
    sortOrder: number;
  }>
) {
  const updateData: Record<string, unknown> = { ...data, updatedAt: new Date() };
  if (data.status === "done") {
    updateData.completedAt = new Date();
  }
  const result = await db
    .update(tasks)
    .set(updateData)
    .where(eq(tasks.id, id))
    .returning();

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/calendar");
  return result[0];
}

export async function deleteTask(id: string) {
  await db.delete(tasks).where(eq(tasks.id, id));
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/calendar");
}

export async function toggleTaskCompletion(taskId: string, date: string) {
  const existing = await db.query.taskCompletions.findFirst({
    where: and(
      eq(taskCompletions.taskId, taskId),
      eq(taskCompletions.completedDate, date)
    ),
  });

  if (existing) {
    await db.delete(taskCompletions).where(eq(taskCompletions.id, existing.id));
  } else {
    await db.insert(taskCompletions).values({
      id: nanoid(),
      taskId,
      completedDate: date,
      createdAt: new Date(),
    });
  }

  revalidatePath("/");
  revalidatePath("/calendar");
}
