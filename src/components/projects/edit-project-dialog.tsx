"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { updateProject } from "@/app/actions/projects";
import type { Project } from "@/types";
import { useTranslations } from "@/lib/i18n/context";

const COLORS = [
  "#6366f1", "#ec4899", "#f59e0b", "#10b981",
  "#3b82f6", "#8b5cf6", "#ef4444", "#06b6d4",
];

const ICONS = ["📋", "🎯", "📚", "💪", "🏃", "🧠", "✍️", "🎨", "💼", "🌱"];

export function EditProjectDialog({
  project,
  trigger,
}: {
  project: Project;
  trigger?: React.ReactNode;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description || "");
  const [color, setColor] = useState(project.color || COLORS[0]);
  const [icon, setIcon] = useState(project.icon || ICONS[0]);
  const [loading, setLoading] = useState(false);

  function handleOpen() {
    setName(project.name);
    setDescription(project.description || "");
    setColor(project.color || COLORS[0]);
    setIcon(project.icon || ICONS[0]);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await updateProject(project.id, {
        name: name.trim(),
        description,
        color,
        icon,
      });
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <span onClick={handleOpen} className="cursor-pointer">
        {trigger || (
          <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("editProject.title")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">{t("createProject.nameLabel")}</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("createProject.namePlaceholder")}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">{t("createProject.descriptionLabel")}</Label>
              <Textarea
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("createProject.descriptionPlaceholder")}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("createProject.colorLabel")}</Label>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      color === c ? "scale-110 border-foreground" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("createProject.iconLabel")}</Label>
              <div className="flex flex-wrap gap-2">
                {ICONS.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-colors ${
                      icon === i ? "border-primary bg-primary/10" : "border-muted"
                    }`}
                    onClick={() => setIcon(i)}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t("editProject.saving") : t("editProject.save")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
