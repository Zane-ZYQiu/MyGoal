"use client";

import { useCallback, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { Task, Project } from "@/types";
import { updateTask } from "@/app/actions/tasks";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TaskCard } from "@/components/tasks/task-card";
import { useTranslations, useLocale } from "@/lib/i18n/context";

export function CalendarView({
  tasks,
  projects,
}: {
  tasks: Task[];
  projects: Project[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const dateLocale = locale === "zh" ? "zh-CN" : "en-US";
  const fcLocale = locale === "zh" ? "zh-cn" : "en";

  const events = tasks.map((task) => {
    const project = projectMap.get(task.projectId);
    return {
      id: task.id,
      title: task.title,
      date: task.scheduledDate || undefined,
      backgroundColor: project?.color || "#6366f1",
      borderColor: project?.color || "#6366f1",
      extendedProps: { task, project },
      classNames: task.status === "done" ? ["opacity-50", "line-through"] : [],
    };
  });

  const handleDateClick = useCallback((info: { dateStr: string }) => {
    setSelectedDate(info.dateStr);
    setSheetOpen(true);
  }, []);

  const handleEventDrop = useCallback(
    async (info: { event: { id: string; startStr: string }; revert: () => void }) => {
      const newDate = info.event.startStr;
      try {
        await updateTask(info.event.id, { scheduledDate: newDate });
      } catch {
        info.revert();
      }
    },
    []
  );

  const selectedTasks = selectedDate
    ? tasks.filter((tk) => tk.scheduledDate === selectedDate)
    : [];

  return (
    <>
      <div className="fc-wrapper">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={fcLocale}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek",
          }}
          events={events}
          dateClick={handleDateClick}
          editable={true}
          eventDrop={handleEventDrop}
          height="auto"
          dayMaxEvents={3}
        />
      </div>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedDate &&
                new Date(selectedDate + "T00:00:00").toLocaleDateString(
                  dateLocale,
                  {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            {selectedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                {t("calendar.noTasks")}
              </p>
            ) : (
              selectedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  projectColor={projectMap.get(task.projectId)?.color}
                />
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
