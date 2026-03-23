"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, Check, X, Globe, Server, Bot } from "lucide-react";
import { updateSettings, switchLanguage } from "@/app/actions/settings";
import { testApiConnection } from "@/app/actions/ai";
import { AI_MODELS } from "@/lib/ai/models";
import { SUPPORTED_LOCALES } from "@/lib/i18n";
import { useTranslations } from "@/lib/i18n/context";
import { useRouter } from "next/navigation";

interface Props {
  initialSettings: Record<string, string>;
}

export function SettingsForm({ initialSettings }: Props) {
  const t = useTranslations();
  const router = useRouter();
  const [form, setForm] = useState({ ...initialSettings });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "fail" | null>(null);

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setTestResult(null);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateSettings(form);
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testApiConnection(
        form.apiEndpoint,
        form.apiKey,
        form.proxyUrl
      );
      setTestResult(result.ok ? "success" : "fail");
    } catch {
      setTestResult("fail");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Language */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4" />
            {t("settings.languageLabel")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("settings.languageDesc")}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {SUPPORTED_LOCALES.map((loc) => (
              <Button
                key={loc.code}
                variant={form.language === loc.code ? "default" : "outline"}
                size="sm"
                onClick={async () => {
                  update("language", loc.code);
                  await switchLanguage(loc.code);
                  router.refresh();
                }}
              >
                {loc.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Server className="h-4 w-4" />
            {t("settings.apiLabel")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("settings.apiDesc")}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("settings.endpointLabel")}</Label>
            <Input
              value={form.apiEndpoint}
              onChange={(e) => update("apiEndpoint", e.target.value)}
              placeholder={t("settings.endpointPlaceholder")}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("settings.apiKeyLabel")}</Label>
            <Input
              type="password"
              value={form.apiKey}
              onChange={(e) => update("apiKey", e.target.value)}
              placeholder={t("settings.apiKeyPlaceholder")}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("settings.proxyLabel")}</Label>
            <Input
              value={form.proxyUrl}
              onChange={(e) => update("proxyUrl", e.target.value)}
              placeholder={t("settings.proxyPlaceholder")}
            />
          </div>
          <Separator />
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestConnection}
              disabled={testing || !form.apiKey}
              className="gap-2"
            >
              {testing ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : null}
              {testing ? t("settings.testing") : t("settings.testConnection")}
            </Button>
            {testResult === "success" && (
              <span className="flex items-center gap-1 text-sm text-green-600">
                <Check className="h-4 w-4" />
                {t("settings.testSuccess")}
              </span>
            )}
            {testResult === "fail" && (
              <span className="flex items-center gap-1 text-sm text-red-600">
                <X className="h-4 w-4" />
                {t("settings.testFailed")}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Default Model */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bot className="h-4 w-4" />
            {t("settings.modelLabel")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("settings.modelDesc")}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Select
              value={form.defaultModel}
              onValueChange={(v) => v && update("defaultModel", v)}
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
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t("settings.customModelLabel")}</Label>
            <Input
              value={form.customModel}
              onChange={(e) => update("customModel", e.target.value)}
              placeholder={t("settings.customModelPlaceholder")}
            />
            <p className="text-xs text-muted-foreground">
              {t("settings.customModelDesc")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? t("settings.saving") : t("settings.save")}
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-sm text-green-600">
            <Check className="h-4 w-4" />
            {t("settings.saved")}
          </span>
        )}
      </div>
    </div>
  );
}
