import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

function escapeIcal(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function formatDateIcal(dateStr: string): string {
  // "2026-03-25" -> "20260325"
  return dateStr.replace(/-/g, "");
}

function nextDay(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00Z"); // Use UTC noon to avoid timezone edge cases
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function nowStamp(): string {
  return new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
}

const PRIORITY_MAP: Record<string, number> = {
  high: 1,
  medium: 5,
  low: 9,
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const projectId = searchParams.get("projectId");

  // Fetch projects with tasks
  const projectList = projectId
    ? await db.query.projects.findMany({
        where: eq(projects.id, projectId),
        with: { tasks: true },
      })
    : await db.query.projects.findMany({
        where: eq(projects.status, "active"),
        with: { tasks: true },
      });

  const stamp = nowStamp();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MyGoal//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:MyGoal Tasks",
  ];

  for (const project of projectList) {
    for (const task of project.tasks) {
      if (!task.scheduledDate) continue;

      const uid = `${task.id}@mygoal`;
      const dtStart = formatDateIcal(task.scheduledDate);
      const dtEnd = formatDateIcal(nextDay(task.scheduledDate));

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${escapeIcal(task.title)}`);

      const descParts: string[] = [];
      if (task.description) descParts.push(task.description);
      descParts.push(`Project: ${project.name}`);
      descParts.push(`Status: ${task.status}`);
      if (descParts.length > 0) {
        lines.push(`DESCRIPTION:${escapeIcal(descParts.join("\n"))}`);
      }

      if (task.priority && PRIORITY_MAP[task.priority] !== undefined) {
        lines.push(`PRIORITY:${PRIORITY_MAP[task.priority]}`);
      }

      if (project.color) {
        lines.push(`X-APPLE-CALENDAR-COLOR:${project.color}`);
      }

      if (task.status === "done") {
        lines.push("STATUS:COMPLETED");
      } else {
        lines.push("STATUS:CONFIRMED");
      }

      lines.push("BEGIN:VALARM");
      lines.push("TRIGGER:-PT30M");
      lines.push("ACTION:DISPLAY");
      lines.push(`DESCRIPTION:${escapeIcal(task.title)}`);
      lines.push("END:VALARM");

      lines.push("END:VEVENT");
    }
  }

  lines.push("END:VCALENDAR");

  const icsContent = lines.join("\r\n");
  const filename = projectId
    ? `mygoal-project-${projectId}.ics`
    : "mygoal-all-tasks.ics";

  // open=1: let the browser/OS handle the file (triggers Apple Calendar etc.)
  // default: force download as attachment
  const openInApp = searchParams.get("open") === "1";

  const headers: Record<string, string> = {
    "Content-Type": "text/calendar; charset=utf-8",
  };
  if (!openInApp) {
    headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  }

  return new Response(icsContent, { headers });
}
