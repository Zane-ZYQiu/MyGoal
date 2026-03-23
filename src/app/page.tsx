import { db } from "@/db";
import { projects, tasks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { format } from "date-fns";
import { TaskCard } from "@/components/tasks/task-card";
import { AiGoalInput } from "@/components/ai/ai-goal-input";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const today = format(new Date(), "yyyy-MM-dd");

  const allProjects = await db.query.projects.findMany({
    where: eq(projects.status, "active"),
  });

  const todayTasks = await db.query.tasks.findMany({
    where: eq(tasks.scheduledDate, today),
    orderBy: (tasks, { asc }) => [asc(tasks.sortOrder)],
  });

  const allTasks = await db.query.tasks.findMany();
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === "done").length;
  const pendingToday = todayTasks.filter((t) => t.status !== "done").length;

  const projectMap = new Map(allProjects.map((p) => [p.id, p]));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <CreateTaskDialog projects={allProjects} defaultDate={today} />
          <AiGoalInput />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <FolderKanban className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{allProjects.length}</p>
                <p className="text-xs text-muted-foreground">Active Projects</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Target className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{pendingToday}</p>
                <p className="text-xs text-muted-foreground">Due Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{completedTasks}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{totalTasks}</p>
                <p className="text-xs text-muted-foreground">Total Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Tasks */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Today&apos;s Tasks</h2>
        {todayTasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <h3 className="font-medium">No tasks for today</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Use the AI Goal Planner to create your first plan, or add a task
                manually
              </p>
              <AiGoalInput
                trigger={
                  <Button variant="outline" className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Create a plan with AI
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {todayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                projectColor={projectMap.get(task.projectId)?.color}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      {allProjects.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Your Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {allProjects.slice(0, 6).map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="transition-shadow hover:shadow-md cursor-pointer">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{project.icon}</span>
                      <span className="font-medium">{project.name}</span>
                      <div
                        className="ml-auto h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
