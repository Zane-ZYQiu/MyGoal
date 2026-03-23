import { db } from "@/db";
import { tasks, projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import { CalendarView } from "@/components/calendar/calendar-view";
import { getProjects } from "@/app/actions/projects";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";

export default async function CalendarPage() {
  const allTasks = await db.query.tasks.findMany({
    orderBy: (tasks, { asc }) => [asc(tasks.scheduledDate)],
  });
  const allProjects = await getProjects();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-muted-foreground">
            View all your tasks across projects by date
          </p>
        </div>
        <CreateTaskDialog projects={allProjects} />
      </div>
      <CalendarView tasks={allTasks} projects={allProjects} />
    </div>
  );
}
