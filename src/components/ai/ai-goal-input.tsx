"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2, Settings } from "lucide-react";
import { generatePlan, acceptPlan } from "@/app/actions/ai";
import Link from "next/link";
import { AiPlanPreview } from "./ai-plan-preview";
import type { AiGeneratedPlan } from "@/lib/ai/schemas";
import { AI_MODELS } from "@/lib/ai/models";
import { useTranslations } from "@/lib/i18n/context";
import { useRouter } from "next/navigation";

const CUSTOM_VALUE = "__custom__";

export function AiGoalInput({
  trigger,
  defaultModel,
}: {
  trigger?: React.ReactNode;
  defaultModel?: string;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(
    defaultModel && AI_MODELS.some((m) => m.id === defaultModel)
      ? defaultModel
      : AI_MODELS[0].id
  );
  const [customModel, setCustomModel] = useState(
    defaultModel && !AI_MODELS.some((m) => m.id === defaultModel)
      ? defaultModel
      : ""
  );
  const [isCustom, setIsCustom] = useState(
    !!defaultModel && !AI_MODELS.some((m) => m.id === defaultModel)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<AiGeneratedPlan | null>(null);
  const [accepting, setAccepting] = useState(false);
  const router = useRouter();

  const effectiveModel = isCustom ? customModel : selectedPreset;

  async function handleGenerate() {
    if (!prompt.trim() || !effectiveModel) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const result = await generatePlan(prompt.trim(), effectiveModel);
      setPlan(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("ai.failedGenerate"));
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept() {
    if (!plan) return;
    setAccepting(true);
    try {
      const { projectId } = await acceptPlan(plan, prompt, effectiveModel);
      setPlan(null);
      setPrompt("");
      setOpen(false);
      router.push(`/projects/${projectId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("ai.failedSave"));
    } finally {
      setAccepting(false);
    }
  }

  function handleRegenerate() {
    setPlan(null);
    handleGenerate();
  }

  function handleClose() {
    setOpen(false);
    setPlan(null);
    setError(null);
  }

  return (
    <>
      <span onClick={() => setOpen(true)} className="cursor-pointer">
        {trigger || (
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" />
            {t("ai.goalPlanner")}
          </Button>
        )}
      </span>
      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              {t("ai.goalPlanner")}
            </DialogTitle>
          </DialogHeader>

          {!plan ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t("ai.describeGoal")}</Label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t("ai.placeholder")}
                  rows={6}
                  className="resize-none"
                />
              </div>
              <div className="space-y-3">
                <Label>{t("ai.modelLabel")}</Label>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <Select
                      value={isCustom ? CUSTOM_VALUE : selectedPreset}
                      onValueChange={(v) => {
                        if (!v) return;
                        if (v === CUSTOM_VALUE) {
                          setIsCustom(true);
                        } else {
                          setIsCustom(false);
                          setSelectedPreset(v);
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("ai.selectModel")} />
                      </SelectTrigger>
                      <SelectContent>
                        {AI_MODELS.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.label} ({m.provider})
                          </SelectItem>
                        ))}
                        <SelectItem value={CUSTOM_VALUE}>
                          ✏️ {t("ai.customModel")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !prompt.trim() || !effectiveModel}
                    className="shrink-0 gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("ai.generating")}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        {t("ai.generatePlan")}
                      </>
                    )}
                  </Button>
                </div>
                {isCustom && (
                  <Input
                    value={customModel}
                    onChange={(e) => setCustomModel(e.target.value)}
                    placeholder={t("ai.customModelPlaceholder")}
                  />
                )}
              </div>
              <div className="flex items-center justify-between pt-1">
                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Settings className="h-3 w-3" />
                  {t("ai.configureApi")}
                </Link>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          ) : (
            <AiPlanPreview
              plan={plan}
              onAccept={handleAccept}
              onRegenerate={handleRegenerate}
              onCancel={() => setPlan(null)}
              accepting={accepting}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
