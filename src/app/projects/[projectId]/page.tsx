import { getProject } from "@/app/actions/projects";
import { getProjects } from "@/app/actions/projects";
import { TaskCard } from "@/components/tasks/task-card";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { EditProjectDialog } from "@/components/projects/edit-project-dialog";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getDictionary, t as tr } from "@/lib/i18n";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const dict = getDictionary(locale);
  const t = (key: string) => tr(dict, key);
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";

  const project = await getProject(projectId);
  if (!project) notFound();

  const allProjects = await getProjects();
  const tasks = project.tasks || [];
  const total = tasks.length;
  const done = tasks.filter((tk) => tk.status === "done").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const tasksByDate = new Map<string, typeof tasks>();
  const unscheduled: typeof tasks = [];
  for (const task of tasks) {
    if (task.scheduledDate) {
      const existing = tasksByDate.get(task.scheduledDate) || [];
      existing.push(task);
      tasksByDate.set(task.scheduledDate, existing);
    } else {
      unscheduled.push(task);
    }
  }

  const sortedDates = [...tasksByDate.keys()].sort();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/projects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{project.icon}</span>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: project.color }}
            />
          </div>
          {project.description && (
            <p className="text-muted-foreground mt-1">{project.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <EditProjectDialog project={project} />
          <DeleteProjectDialog projectId={project.id} redirectAfter />
          <CreateTaskDialog projects={allProjects} defaultProjectId={project.id} />
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <div className="flex gap-2">
            <Badge variant="secondary">
              {total} {t("projectDetail.tasks")}
            </Badge>
            <Badge variant="default">
              {done} {t("projectDetail.completed")}
            </Badge>
          </div>
          <span className="text-muted-foreground">{progress}%</span>
        </div>
        <div className="h-3 rounded-full bg-muted">
          <div
            className="h-3 rounded-full transition-all"
            style={{
              width: `${progress}%`,
              backgroundColor: project.color,
            }}
          />
        </div>
      </div>

      {/* Tasks by date */}
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">{t("projectDetail.noTasks")}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => (
            <div key={date}>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">
                {new Date(date + "T00:00:00").toLocaleDateString(dateLocale, {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </h3>
              <div className="space-y-2">
                {tasksByDate.get(date)!.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    projectColor={project.color}
                  />
                ))}
              </div>
            </div>
          ))}
          {unscheduled.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">
                {t("projectDetail.unscheduled")}
              </h3>
              <div className="space-y-2">
                {unscheduled.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    projectColor={project.color}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
