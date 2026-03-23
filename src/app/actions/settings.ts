"use server";

import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const DEFAULTS: Record<string, string> = {
  language: "en",
  apiEndpoint: "",
  apiKey: "",
  proxyUrl: "",
  defaultModel: "anthropic/claude-sonnet-4.6",
  customModel: "",
};

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(settings);
  const result = { ...DEFAULTS };
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export async function getSetting(key: string): Promise<string> {
  const row = await db.select().from(settings).where(eq(settings.key, key)).get();
  return row?.value ?? DEFAULTS[key] ?? "";
}

export async function updateSetting(key: string, value: string) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key, value, updatedAt: now })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: now },
    });

  if (key === "language") {
    const cookieStore = await cookies();
    cookieStore.set("locale", value, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
}

/**
 * Instant language switch — sets DB + cookie, revalidates everything.
 * Used by the language switcher component (no Save button needed).
 */
export async function switchLanguage(lang: string) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key: "language", value: lang, updatedAt: now })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: lang, updatedAt: now },
    });

  const cookieStore = await cookies();
  cookieStore.set("locale", lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  revalidatePath("/", "layout");
}

export async function updateSettings(entries: Record<string, string>) {
  const now = new Date();
  for (const [key, value] of Object.entries(entries)) {
    await db
      .insert(settings)
      .values({ key, value, updatedAt: now })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: now },
      });
  }

  if ("language" in entries) {
    const cookieStore = await cookies();
    cookieStore.set("locale", entries.language, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  revalidatePath("/");
  revalidatePath("/settings");
  revalidatePath("/projects");
  revalidatePath("/calendar");
}
