import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { cookies } from "next/headers";
import { getDictionary } from "@/lib/i18n";
import { LocaleProvider } from "@/lib/i18n/context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyGoal — AI-Powered Goal Planner",
  description: "Break down any goal into daily actionable tasks with AI",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const dictionary = getDictionary(locale);

  return (
    <html
      lang={locale === "zh" ? "zh-CN" : "en"}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex h-full min-h-screen">
        <LocaleProvider locale={locale} dictionary={dictionary}>
          <Sidebar />
          <div className="flex-1 flex flex-col min-h-0">
            <header className="flex items-center justify-end px-6 py-2 border-b shrink-0">
              <LanguageSwitcher />
            </header>
            <main className="flex-1 overflow-auto min-h-0">{children}</main>
          </div>
        </LocaleProvider>
      </body>
    </html>
  );
}
