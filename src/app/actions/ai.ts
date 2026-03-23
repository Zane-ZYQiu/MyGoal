"use server";

import { generateObject, generateText } from "ai";
import { db } from "@/db";
import { projects, tasks, aiPlans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { AiGeneratedPlanSchema } from "@/lib/ai/schemas";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { getConfiguredModel, testConnection } from "@/lib/ai/providers";
import type { AiGeneratedPlan, AiTask } from "@/lib/ai/schemas";
import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Normalization helpers (for models with loose JSON output)          */
/* ------------------------------------------------------------------ */

function normalizeTask(raw: Record<string, unknown>): AiTask | null {
  try {
    const title = (raw.title as string) || "";
    if (!title) return null;

    const scheduledDate =
      (raw.scheduledDate as string) ||
      (raw.date as string) ||
      (raw.scheduled_date as string) ||
      "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate)) return null;

    const priority = ["low", "medium", "high"].includes(raw.priority as string)
      ? (raw.priority as "low" | "medium" | "high")
      : "medium";

    const isRecurring =
      typeof raw.isRecurring === "boolean"
        ? raw.isRecurring
        : raw.is_recurring === true;

    const description =
      (raw.description as string) || (raw.details as string) || undefined;

    const result: AiTask = {
      title,
      description,
      scheduledDate,
      priority,
      isRecurring,
    };

    const rr =
      (raw.recurrenceRule as Record<string, unknown>) ||
      (raw.recurrence_rule as Record<string, unknown>);
    if (rr && isRecurring) {
      const pattern = ["daily", "weekly", "custom"].includes(rr.pattern as string)
        ? (rr.pattern as "daily" | "weekly" | "custom")
        : "daily";
      result.recurrenceRule = {
        pattern,
        daysOfWeek: Array.isArray(rr.daysOfWeek || rr.days_of_week)
          ? ((rr.daysOfWeek || rr.days_of_week) as number[])
          : undefined,
        interval: typeof rr.interval === "number" ? rr.interval : undefined,
        endDate: typeof rr.endDate === "string" ? rr.endDate : undefined,
      };
    }

    return result;
  } catch {
    return null;
  }
}

function normalizePlan(raw: Record<string, unknown>): AiGeneratedPlan {
  const projectName =
    (raw.projectName as string) ||
    (raw.project_name as string) ||
    (raw.name as string) ||
    "Untitled Plan";

  const projectDescription =
    (raw.projectDescription as string) ||
    (raw.project_description as string) ||
    (raw.description as string) ||
    "";

  const projectColor =
    (raw.projectColor as string) ||
    (raw.project_color as string) ||
    (raw.color as string) ||
    "#6366f1";

  const projectIcon =
    (raw.projectIcon as string) ||
    (raw.project_icon as string) ||
    (raw.icon as string) ||
    "🎯";

  const summary =
    (raw.summary as string) || (raw.plan_summary as string) || "";

  const rawTasks: Record<string, unknown>[] = [];

  if (Array.isArray(raw.tasks)) {
    for (const item of raw.tasks) {
      if (typeof item === "object" && item !== null) {
        const obj = item as Record<string, unknown>;
        if (Array.isArray(obj.subtasks)) {
          for (const sub of obj.subtasks) {
            if (typeof sub === "object" && sub !== null) {
              const subObj = sub as Record<string, unknown>;
              if (!subObj.scheduledDate && !subObj.date && (obj.scheduledDate || obj.date)) {
                subObj.scheduledDate = obj.scheduledDate || obj.date;
              }
              rawTasks.push(subObj);
            }
          }
        } else if (Array.isArray(obj.tasks)) {
          for (const sub of obj.tasks) {
            if (typeof sub === "object" && sub !== null) {
              const subObj = sub as Record<string, unknown>;
              if (!subObj.scheduledDate && !subObj.date && (obj.scheduledDate || obj.date)) {
                subObj.scheduledDate = obj.scheduledDate || obj.date;
              }
              rawTasks.push(subObj);
            }
          }
        } else {
          rawTasks.push(obj);
        }
      }
    }
  }

  const normalizedTasks = rawTasks
    .map(normalizeTask)
    .filter((t): t is AiTask => t !== null);

  if (normalizedTasks.length === 0) {
    throw new Error("AI response contained no valid tasks. Please try again.");
  }

  return {
    projectName,
    projectDescription,
    projectColor,
    projectIcon,
    tasks: normalizedTasks,
    summary,
  };
}

function extractJson(text: string): Record<string, unknown> {
  let s = text.trim();
  const fenceMatch = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) s = fenceMatch[1].trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    s = s.slice(start, end + 1);
  }
  // Remove common JSON issues from LLM output
  s = s.replace(/,\s*([}\]])/g, "$1"); // trailing commas
  s = s.replace(/\/\/[^\n]*/g, "");     // single-line comments
  s = s.replace(/\/\*[\s\S]*?\*\//g, ""); // block comments
  s = s.replace(/[\x00-\x1F\x7F]/g, (ch) =>
    ch === "\n" || ch === "\r" || ch === "\t" ? ch : ""
  ); // remove invalid control chars
  try {
    return JSON.parse(s);
  } catch {
    // Try to fix truncated JSON by closing open brackets/braces
    let fixed = s;
    const opens = (fixed.match(/\[/g) || []).length;
    const closes = (fixed.match(/\]/g) || []).length;
    const openBraces = (fixed.match(/\{/g) || []).length;
    const closeBraces = (fixed.match(/\}/g) || []).length;
    fixed += "]".repeat(Math.max(0, opens - closes));
    fixed += "}".repeat(Math.max(0, openBraces - closeBraces));
    return JSON.parse(fixed);
  }
}

const schemaJson = JSON.stringify(z.toJSONSchema(AiGeneratedPlanSchema), null, 2);

/* ------------------------------------------------------------------ */
/*  Public server actions                                              */
/* ------------------------------------------------------------------ */

export async function generatePlan(userPrompt: string, modelId: string) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";

  const existingProjects = await db.query.projects.findMany({
    where: eq(projects.status, "active"),
  });

  const systemPrompt = buildSystemPrompt(existingProjects, locale);
  const model = await getConfiguredModel(modelId);

  // Strategy 1: Try generateObject
  try {
    const { object } = await generateObject({
      model,
      schema: AiGeneratedPlanSchema,
      system: systemPrompt,
      prompt: userPrompt,
    });
    return object;
  } catch {
    // Strategy 2: Fall back to generateText + JSON parse + normalization
    const jsonPrompt = `${userPrompt}

CRITICAL: You must respond with ONLY a raw JSON object (no markdown, no code fences, no explanation).
The JSON must use these EXACT field names at the top level:
- projectName (string)
- projectDescription (string)
- projectColor (hex string like "#6366f1")
- projectIcon (single emoji)
- summary (string)
- tasks (array of objects)

Each task object must have these EXACT field names:
- title (string)
- description (string, optional)
- scheduledDate (string, YYYY-MM-DD format)
- priority ("low" | "medium" | "high")
- isRecurring (boolean)
- recurrenceRule (optional object with: pattern, daysOfWeek, interval, endDate)

Full JSON Schema for reference:
${schemaJson}`;

    const { text } = await generateText({
      model,
      system:
        systemPrompt +
        "\n\nIMPORTANT: Always respond with ONLY a raw JSON object. No markdown, no code fences, no text before or after the JSON.",
      prompt: jsonPrompt,
    });

    const parsed = extractJson(text);
    const strict = AiGeneratedPlanSchema.safeParse(parsed);
    if (strict.success) return strict.data;
    return normalizePlan(parsed);
  }
}

export async function acceptPlan(
  plan: AiGeneratedPlan,
  userPrompt: string,
  model: string
) {
  const now = new Date();
  const projectId = nanoid();
  const planId = nanoid();

  await db.insert(projects).values({
    id: projectId,
    name: plan.projectName,
    description: plan.projectDescription,
    color: plan.projectColor,
    icon: plan.projectIcon,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(aiPlans).values({
    id: planId,
    projectId,
    prompt: userPrompt,
    model,
    rawResponse: JSON.stringify(plan),
    taskCount: plan.tasks.length,
    createdAt: now,
  });

  for (let i = 0; i < plan.tasks.length; i++) {
    const task = plan.tasks[i];
    await db.insert(tasks).values({
      id: nanoid(),
      projectId,
      title: task.title,
      description: task.description || null,
      scheduledDate: task.scheduledDate,
      priority: task.priority,
      isRecurring: task.isRecurring,
      recurrenceRule: task.recurrenceRule
        ? JSON.stringify(task.recurrenceRule)
        : null,
      sortOrder: i,
      source: "ai_generated",
      aiPlanId: planId,
      createdAt: now,
      updatedAt: now,
    });
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/calendar");

  return { projectId };
}

export async function testApiConnection(
  apiEndpoint: string,
  apiKey: string,
  proxyUrl: string
): Promise<{ ok: boolean }> {
  try {
    const ok = await testConnection(apiEndpoint, apiKey, proxyUrl);
    return { ok };
  } catch {
    return { ok: false };
  }
}
