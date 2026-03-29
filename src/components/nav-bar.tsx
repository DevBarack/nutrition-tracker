"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Video, ChefHat, Activity, CalendarDays, User } from "lucide-react";

export function NavBar() {
  const pathname = usePathname();
  const { lang } = useStore();

  if (pathname === "/login") return null;

  const navItems = [
    { href: "/", label: t(lang, "home"), icon: LayoutDashboard },
    { href: "/analyzer", label: t(lang, "analyze"), icon: Video },
    { href: "/recipes", label: t(lang, "cookbook"), icon: ChefHat },
    { href: "/progress", label: t(lang, "progress"), icon: Activity },
    { href: "/history", label: t(lang, "history"), icon: CalendarDays },
    { href: "/profile", label: t(lang, "profile"), icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="mx-auto max-w-md px-3 pb-2">
        <div className="flex items-center justify-around rounded-[24px] bg-[#0a0a0a]/95 px-1 py-1.5 shadow-2xl shadow-black/60 ring-1 ring-white/[0.05] backdrop-blur-xl">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={cn(
                  "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 text-[9px] font-medium transition-all sm:px-3 sm:text-[10px]",
                  isActive ? "text-[#c8e972]" : "text-[#444] active:text-[#666]"
                )}>
                <item.icon className={cn("h-[18px] w-[18px]", isActive && "drop-shadow-[0_0_8px_rgba(200,233,114,0.5)]")} />
                <span className="max-w-[48px] truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
