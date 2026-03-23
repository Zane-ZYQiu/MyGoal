import { db } from "@/db";
import { CalendarView } from "@/components/calendar/calendar-view";
import { getProjects } from "@/app/actions/projects";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { CalendarExportButton } from "@/components/calendar/calendar-export-button";
import { cookies } from "next/headers";
import { getDictionary, t as tr } from "@/lib/i18n";

export default async function CalendarPage() {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const dict = getDictionary(locale);
  const t = (key: string) => tr(dict, key);

  const allTasks = await db.query.tasks.findMany({
    orderBy: (tasks, { asc }) => [asc(tasks.scheduledDate)],
  });
  const allProjects = await getProjects();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("calendar.title")}</h1>
          <p className="text-muted-foreground">{t("calendar.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <CalendarExportButton projects={allProjects} />
          <CreateTaskDialog projects={allProjects} />
        </div>
      </div>
      <CalendarView tasks={allTasks} projects={allProjects} />
    </div>
  );
}
