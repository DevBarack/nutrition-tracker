"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";

interface MacroBarProps {
  fat: number;
  protein: number;
  carbs: number;
  fatGoal: number;
  proteinGoal: number;
  carbsGoal: number;
}

export function MacroBar({ fat, protein, carbs, fatGoal, proteinGoal, carbsGoal }: MacroBarProps) {
  const { lang } = useStore();

  const macros = [
    { label: t(lang, "protein"), value: protein, goal: proteinGoal, color: "#10b981", bg: "bg-emerald-500/15" },
    { label: t(lang, "carbs"), value: carbs, goal: carbsGoal, color: "#c8e972", bg: "bg-[#c8e972]/15" },
    { label: t(lang, "fat"), value: fat, goal: fatGoal, color: "#f59e0b", bg: "bg-amber-500/15" },
  ];

  return (
    <div className="flex items-center justify-center gap-5" dir={lang === "ar" ? "rtl" : "ltr"}>
      {macros.map((m) => (
        <div key={m.label} className="flex items-center gap-2">
          <div className={`flex h-8 w-8 items-center justify-center rounded-full ${m.bg}`}>
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
          </div>
          <div>
            <p className="text-xs text-[#666]">{m.label}</p>
            <p className="text-sm font-semibold">
              {Math.round(m.value)}
              <span className="text-[#555]">/{Math.round(m.goal)}g</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
