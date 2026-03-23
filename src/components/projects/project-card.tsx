"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Project, Task } from "@/types";
import { useTranslations } from "@/lib/i18n/context";

export function ProjectCard({
  project,
  tasks,
}: {
  project: Project;
  tasks: Task[];
}) {
  const t = useTranslations();
  const total = tasks.length;
  const done = tasks.filter((tk) => tk.status === "done").length;
  const pending = tasks.filter((tk) => tk.status === "pending").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="transition-shadow hover:shadow-md cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{project.icon}</span>
              <CardTitle className="text-lg">{project.name}</CardTitle>
            </div>
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: project.color }}
            />
          </div>
          {project.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {project.description}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Badge variant="secondary">
                {total} {t("projectCard.tasks")}
              </Badge>
              {pending > 0 && (
                <Badge variant="outline">
                  {pending} {t("projectCard.pending")}
                </Badge>
              )}
              {done > 0 && (
                <Badge variant="default">
                  {done} {t("projectCard.done")}
                </Badge>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t("projectCard.progress")}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: project.color,
                  }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
