import { getProjectsWithTasks } from "@/app/actions/projects";
import { ProjectCard } from "@/components/projects/project-card";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import { FolderKanban } from "lucide-react";
import { cookies } from "next/headers";
import { getDictionary, t as tr } from "@/lib/i18n";

export default async function ProjectsPage() {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const dict = getDictionary(locale);
  const t = (key: string) => tr(dict, key);

  const projects = await getProjectsWithTasks();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{t("projects.title")}</h1>
          <p className="text-muted-foreground">{t("projects.subtitle")}</p>
        </div>
        <CreateProjectDialog />
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FolderKanban className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium">{t("projects.noProjectsTitle")}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {t("projects.noProjectsDesc")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={project.tasks}
            />
          ))}
        </div>
      )}
    </div>
  );
}
