import { getSettings } from "@/app/actions/settings";
import { SettingsForm } from "@/components/settings/settings-form";
import { cookies } from "next/headers";
import { getDictionary } from "@/lib/i18n";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const dict = getDictionary(locale);
  const currentSettings = await getSettings();

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{dict["settings.title"]}</h1>
        <p className="text-muted-foreground">{dict["settings.subtitle"]}</p>
      </div>
      <SettingsForm initialSettings={currentSettings} />
    </div>
  );
}
