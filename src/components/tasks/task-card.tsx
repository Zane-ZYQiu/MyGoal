"use client";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { updateTask } from "@/app/actions/tasks";
import { EditTaskDialog } from "@/components/tasks/edit-task-dialog";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n/context";

const priorityColors = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-red-100 text-red-700",
};

export function TaskCard({
  task,
  projectColor,
  showDate,
}: {
  task: Task;
  projectColor?: string;
  showDate?: boolean;
}) {
  const t = useTranslations();
  const isDone = task.status === "done";

  async function handleToggle() {
    await updateTask(task.id, {
      status: isDone ? "pending" : "done",
    });
  }

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-lg border p-3 transition-colors",
        isDone && "opacity-60"
      )}
      style={{
        borderLeftWidth: "3px",
        borderLeftColor: projectColor || "#6366f1",
      }}
    >
      <Checkbox
        checked={isDone}
        onCheckedChange={handleToggle}
        className="mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm font-medium",
            isDone && "line-through text-muted-foreground"
          )}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {task.description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className={cn("text-xs", priorityColors[task.priority])}>
            {t(`priority.${task.priority}`)}
          </Badge>
          {showDate && task.scheduledDate && (
            <span className="text-xs text-muted-foreground">
              {task.scheduledDate}
            </span>
          )}
          {task.source === "ai_generated" && (
            <Badge variant="secondary" className="text-xs">
              {t("task.aiBadge")}
            </Badge>
          )}
        </div>
      </div>
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <EditTaskDialog task={task} />
        <DeleteTaskDialog taskId={task.id} />
      </div>
    </div>
  );
}
