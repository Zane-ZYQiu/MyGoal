"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderKanban,
  Calendar,
  Settings,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";

export function Sidebar() {
  const pathname = usePathname();
  const t = useTranslations();

  const navItems = [
    { href: "/", label: t("sidebar.dashboard"), icon: LayoutDashboard },
    { href: "/projects", label: t("sidebar.projects"), icon: FolderKanban },
    { href: "/calendar", label: t("sidebar.calendar"), icon: Calendar },
    { href: "/settings", label: t("sidebar.settings"), icon: Settings },
  ];

  return (
    <aside className="flex h-screen w-60 flex-col border-r bg-muted/30">
      <div className="flex items-center gap-2 border-b px-6 py-4">
        <Sparkles className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">{t("sidebar.brand")}</h1>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
