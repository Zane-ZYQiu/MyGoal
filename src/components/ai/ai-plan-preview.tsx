"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, RefreshCw, X, Loader2 } from "lucide-react";
import type { AiGeneratedPlan } from "@/lib/ai/schemas";
import { useTranslations, useLocale } from "@/lib/i18n/context";

const priorityColors = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-red-100 text-red-700",
};

export function AiPlanPreview({
  plan,
  onAccept,
  onRegenerate,
  onCancel,
  accepting,
}: {
  plan: AiGeneratedPlan;
  onAccept: () => void;
  onRegenerate: () => void;
  onCancel: () => void;
  accepting: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";

  const tasksByDate = new Map<string, typeof plan.tasks>();
  for (const task of plan.tasks) {
    const existing = tasksByDate.get(task.scheduledDate) || [];
    existing.push(task);
    tasksByDate.set(task.scheduledDate, existing);
  }
  const sortedDates = [...tasksByDate.keys()].sort();

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{plan.projectIcon}</span>
            <div>
              <h3 className="text-lg font-semibold">{plan.projectName}</h3>
              <p className="text-sm text-muted-foreground">
                {plan.projectDescription}
              </p>
            </div>
            <div
              className="ml-auto h-4 w-4 rounded-full"
              style={{ backgroundColor: plan.projectColor }}
            />
          </div>
          <Separator className="my-3" />
          <p className="text-sm">{plan.summary}</p>
          <div className="flex gap-2 mt-3">
            <Badge variant="secondary">
              {plan.tasks.length} {t("planPreview.tasks")}
            </Badge>
            <Badge variant="secondary">
              {sortedDates.length} {t("planPreview.days")}
            </Badge>
            {plan.tasks.some((tk) => tk.isRecurring) && (
              <Badge variant="outline">{t("planPreview.hasRecurring")}</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="max-h-[40vh] overflow-y-auto space-y-4 pr-1">
        {sortedDates.map((date) => (
          <div key={date}>
            <h4 className="text-xs font-medium text-muted-foreground mb-2 sticky top-0 bg-background py-1">
              {new Date(date + "T00:00:00").toLocaleDateString(dateLocale, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </h4>
            <div className="space-y-1.5">
              {tasksByDate.get(date)!.map((task, i) => (
                <div
                  key={`${date}-${i}`}
                  className="flex items-start gap-2 rounded border p-2 text-sm"
                  style={{ borderLeftWidth: "3px", borderLeftColor: plan.projectColor }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Badge
                      variant="outline"
                      className={`text-xs ${priorityColors[task.priority]}`}
                    >
                      {t(`priority.${task.priority}`)}
                    </Badge>
                    {task.isRecurring && (
                      <Badge variant="secondary" className="text-xs">
                        {t("planPreview.recurring")}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={onAccept} disabled={accepting} className="flex-1 gap-2">
          {accepting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("planPreview.saving")}
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              {t("planPreview.acceptPlan")}
            </>
          )}
        </Button>
        <Button variant="outline" onClick={onRegenerate} disabled={accepting}>
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={accepting}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
