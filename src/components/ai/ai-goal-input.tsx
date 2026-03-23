"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { Sparkles, Loader2 } from "lucide-react";
import { generatePlan, acceptPlan } from "@/app/actions/ai";
import { AiPlanPreview } from "./ai-plan-preview";
import type { AiGeneratedPlan } from "@/lib/ai/schemas";
import { AI_MODELS, type ModelId } from "@/lib/ai/models";
import { useRouter } from "next/navigation";

export function AiGoalInput({ trigger }: { trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [modelId, setModelId] = useState<ModelId>("anthropic/claude-sonnet-4.6");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<AiGeneratedPlan | null>(null);
  const [accepting, setAccepting] = useState(false);
  const router = useRouter();

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const result = await generatePlan(prompt.trim(), modelId);
      setPlan(result);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to generate plan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept() {
    if (!plan) return;
    setAccepting(true);
    try {
      const { projectId } = await acceptPlan(plan, prompt, modelId);
      setPlan(null);
      setPrompt("");
      setOpen(false);
      router.push(`/projects/${projectId}`);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to save plan. Please try again."
      );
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

  const selectedModel = AI_MODELS.find((m) => m.id === modelId);

  return (
    <>
      <span onClick={() => setOpen(true)} className="cursor-pointer">
        {trigger || (
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" />
            AI Goal Planner
          </Button>
        )}
      </span>
      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Goal Planner
          </DialogTitle>
        </DialogHeader>

        {!plan ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Describe your goal</Label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Examples:\n• I want to study for the IELTS exam for 60 days, aiming for a score of 8\n• Read the Bible for 15 minutes every day for the next month\n• Go to the bank tomorrow to fix my credit card issue\n• 30-day eye care routine: practice looking into the distance daily`}
                rows={6}
                className="resize-none"
              />
            </div>
            <div className="flex items-end gap-4">
              <div className="space-y-2 min-w-0 flex-1">
                <Label>AI Model</Label>
                <Select
                  value={modelId}
                  onValueChange={(v) => v && setModelId(v as ModelId)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {selectedModel
                        ? `${selectedModel.label} (${selectedModel.provider})`
                        : "Select model"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {AI_MODELS.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.label} ({m.provider})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                className="shrink-0 gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Plan
                  </>
                )}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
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
