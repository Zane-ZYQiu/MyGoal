"use client";

import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, Apple, ExternalLink } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

function GoogleCalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M18.316 5.684H5.684v12.632h12.632V5.684z" fill="#fff" />
      <path d="M18.316 23.368L23.368 18.316V5.684L18.316.632v5.052H5.684V.632L.632 5.684v12.632l5.052 5.052h12.632z" fill="#4285F4" />
      <path d="M8.842 17.474a3.22 3.22 0 01-1.14-.81l.636-.738c.252.276.546.486.906.636.36.15.714.222 1.068.222.378 0 .684-.09.918-.27a.87.87 0 00.348-.72.81.81 0 00-.348-.696c-.234-.168-.57-.252-1.008-.252h-.624v-.936h.564c.378 0 .678-.078.9-.234a.77.77 0 00.33-.666c0-.276-.102-.498-.306-.66-.204-.162-.48-.246-.828-.246-.312 0-.6.066-.87.198-.27.132-.504.324-.702.576l-.636-.696c.264-.318.582-.558.954-.72a3 3 0 011.254-.246c.378 0 .714.06 1.008.18.294.12.522.294.684.522.162.228.246.498.246.81 0 .336-.096.618-.288.846-.192.228-.438.384-.738.468v.036c.348.072.63.228.846.468.216.24.324.546.324.918 0 .348-.09.654-.27.918-.18.264-.432.468-.756.612-.324.144-.696.216-1.116.216-.516 0-.984-.102-1.398-.306z" fill="#EA4335" />
      <path d="M15.462 17.376v-6.6h-.036l-1.386.852-.42-.78 2.016-1.2h.9v7.728h-1.074z" fill="#4285F4" />
      <path d="M23.368 18.316l-5.052 5.052V18.316h5.052z" fill="#1A73E8" />
      <path d="M5.684.632L.632 5.684h5.052V.632z" fill="#1A73E8" />
      <path d="M5.684 18.316H.632l5.052 5.052v-5.052z" fill="#0D652D" />
      <path d="M.632 5.684v12.632h5.052V5.684H.632z" fill="#34A853" />
      <path d="M18.316.632v5.052h5.052L18.316.632z" fill="#FBBC04" />
      <path d="M23.368 5.684H18.316v12.632h5.052V5.684z" fill="#EA4335" />
    </svg>
  );
}

export function CalendarExportButton({
  projects,
}: {
  projects: Project[];
}) {
  const t = useTranslations();
  const [downloading, setDownloading] = useState(false);

  function getExportUrl(projectId?: string) {
    const base = "/api/calendar/export";
    return projectId ? `${base}?projectId=${projectId}` : base;
  }

  /** Download .ics and return the blob URL */
  async function downloadIcs(projectId?: string): Promise<string> {
    const res = await fetch(getExportUrl(projectId));
    const blob = await res.blob();
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = projectId ? `mygoal-project.ics` : `mygoal-all-tasks.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return url;
  }

  /** Download .ics file only */
  async function handleDownload(projectId?: string) {
    setDownloading(true);
    try {
      const url = await downloadIcs(projectId);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  /** Apple Calendar: open .ics directly to trigger system handler */
  async function handleAppleCalendar(projectId?: string) {
    setDownloading(true);
    try {
      const res = await fetch(getExportUrl(projectId));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setDownloading(false);
    }
  }

  /** Google Calendar: download .ics then open Google Calendar import page */
  async function handleGoogleCalendar(projectId?: string) {
    setDownloading(true);
    try {
      const url = await downloadIcs(projectId);
      URL.revokeObjectURL(url);
      window.open(
        "https://calendar.google.com/calendar/r/settings/export",
        "_blank"
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "gap-2"
        )}
        disabled={downloading}
      >
        <Download className="h-4 w-4" />
        {t("calendar.export")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <div className="px-2 py-1.5">
          <p className="text-xs text-muted-foreground">
            {t("calendar.exportDesc")}
          </p>
        </div>
        <DropdownMenuSeparator />

        {/* Quick actions - all tasks */}
        <div className="px-2 py-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            {t("calendar.exportAll")}
          </p>
        </div>

        <DropdownMenuItem
          onClick={() => handleAppleCalendar()}
          className="gap-2"
        >
          <Apple className="h-4 w-4 shrink-0" />
          {t("calendar.addToApple")}
          <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleGoogleCalendar()}
          className="gap-2"
        >
          <GoogleCalendarIcon className="h-4 w-4 shrink-0" />
          {t("calendar.addToGoogle")}
          <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => handleDownload()} className="gap-2">
          <Download className="h-4 w-4 shrink-0" />
          {t("calendar.downloadIcs")}
        </DropdownMenuItem>

        {/* Export by project */}
        {projects.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {t("calendar.exportByProject")}
              </p>
            </div>
            {projects.map((project) => (
              <DropdownMenu key={project.id}>
                <DropdownMenuTrigger className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-sm hover:bg-accent cursor-pointer outline-none">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <span className="truncate">
                    {project.icon} {project.name}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="left" className="w-56">
                  <DropdownMenuItem
                    onClick={() => handleAppleCalendar(project.id)}
                    className="gap-2"
                  >
                    <Apple className="h-4 w-4 shrink-0" />
                    {t("calendar.addToApple")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleGoogleCalendar(project.id)}
                    className="gap-2"
                  >
                    <GoogleCalendarIcon className="h-4 w-4 shrink-0" />
                    {t("calendar.addToGoogle")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDownload(project.id)}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    {t("calendar.downloadIcs")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
