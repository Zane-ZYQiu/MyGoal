"use server";

import { db } from "@/db";
import { projects, tasks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";

export async function getProjects() {
  return db.query.projects.findMany({
    where: eq(projects.status, "active"),
    orderBy: (projects, { desc }) => [desc(projects.createdAt)],
  });
}

export async function getProjectsWithTasks() {
  return db.query.projects.findMany({
    where: eq(projects.status, "active"),
    with: { tasks: true },
    orderBy: (projects, { desc }) => [desc(projects.createdAt)],
  });
}

export async function getProject(id: string) {
  return db.query.projects.findFirst({
    where: eq(projects.id, id),
    with: { tasks: { orderBy: (tasks, { asc }) => [asc(tasks.scheduledDate), asc(tasks.sortOrder)] } },
  });
}

export async function createProject(data: {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}) {
  const now = new Date();
  const project = await db
    .insert(projects)
    .values({
      id: nanoid(),
      name: data.name,
      description: data.description || null,
      color: data.color || "#6366f1",
      icon: data.icon || "📋",
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  revalidatePath("/");
  revalidatePath("/projects");
  return project[0];
}

export async function updateProject(
  id: string,
  data: Partial<{ name: string; description: string; color: string; icon: string; status: "active" | "archived" | "completed" }>
) {
  const result = await db
    .update(projects)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning();

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return result[0];
}

export async function deleteProject(id: string) {
  await db.delete(projects).where(eq(projects.id, id));
  revalidatePath("/");
  revalidatePath("/projects");
}
