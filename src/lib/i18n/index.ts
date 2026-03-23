import en from "./locales/en.json";
import zh from "./locales/zh.json";

const dictionaries: Record<string, Record<string, string>> = { en, zh };

export type Dictionary = Record<string, string>;

export function getDictionary(locale: string): Dictionary {
  return dictionaries[locale] || dictionaries.en;
}

export function t(dict: Dictionary, key: string, vars?: Record<string, string | number>): string {
  let text = dict[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

export const SUPPORTED_LOCALES = [
  { code: "en", label: "English" },
  { code: "zh", label: "中文" },
] as const;
