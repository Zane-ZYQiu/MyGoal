import { z } from "zod";

export const RecurrenceRuleSchema = z.object({
  pattern: z.enum(["daily", "weekly", "custom"]).describe("Recurrence pattern"),
  daysOfWeek: z
    .array(z.number().min(0).max(6))
    .optional()
    .describe("Days of week (0=Sunday, 6=Saturday), only for weekly/custom"),
  interval: z.number().optional().describe("Repeat every N days/weeks"),
  endDate: z.string().optional().describe("End date in YYYY-MM-DD format"),
});

export const AiTaskSchema = z.object({
  title: z.string().describe("Concise, actionable task title"),
  description: z
    .string()
    .optional()
    .describe("Additional details, instructions, or tips"),
  scheduledDate: z.string().describe("Date in YYYY-MM-DD format"),
  priority: z.enum(["low", "medium", "high"]).describe("Task priority level"),
  isRecurring: z.boolean().describe("Whether this task repeats"),
  recurrenceRule: RecurrenceRuleSchema.optional().describe(
    "Recurrence configuration, only if isRecurring is true"
  ),
});

export const AiGeneratedPlanSchema = z.object({
  projectName: z
    .string()
    .describe("Short, descriptive name for the project/goal"),
  projectDescription: z
    .string()
    .describe("Brief description of the overall goal and approach"),
  projectColor: z
    .string()
    .describe("Hex color code for the project (e.g., #6366f1)"),
  projectIcon: z
    .string()
    .describe("Single emoji icon representing this goal"),
  tasks: z
    .array(AiTaskSchema)
    .describe("List of all tasks that make up this plan"),
  summary: z
    .string()
    .describe(
      "Human-readable summary explaining the plan structure and strategy"
    ),
});

export type AiGeneratedPlan = z.infer<typeof AiGeneratedPlanSchema>;
export type AiTask = z.infer<typeof AiTaskSchema>;
