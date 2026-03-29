"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { CalorieRing } from "@/components/calorie-ring";
import { MacroBar } from "@/components/macro-bar";
import { MealList } from "@/components/meal-list";
import { MealForm } from "@/components/meal-form";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function DashboardPage() {
  const { profile, todayMeals, isLoading, lang } = useStore();

  if (isLoading) {
    return (
      <div className="animate-fade-up space-y-5 px-4 pt-12">
        <Skeleton className="h-8 w-48 rounded-2xl" />
        <Skeleton className="mx-auto h-48 w-full rounded-3xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-40 rounded-3xl" />
      </div>
    );
  }

  if (!profile) return <div className="flex min-h-[60vh] items-center justify-center"><p className="text-[#555]">Loading...</p></div>;

  const totalCalories = todayMeals.reduce((s, m) => s + m.calories, 0);
  const totalFat = todayMeals.reduce((s, m) => s + Number(m.fat_g), 0);
  const totalProtein = todayMeals.reduce((s, m) => s + Number(m.protein_g), 0);
  const totalCarbs = todayMeals.reduce((s, m) => s + Number(m.carbs_g), 0);
  const fatGoalG = (profile.calorie_goal * profile.fat_pct) / 100 / 9;
  const proteinGoalG = (profile.calorie_goal * profile.protein_pct) / 100 / 4;
  const carbsGoalG = (profile.calorie_goal * profile.carbs_pct) / 100 / 4;

  return (
    <div className="animate-fade-up space-y-5 px-4 pt-12" dir={lang === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-wide text-[#555]">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="text-2xl font-bold">{t(lang, "today")}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#c8e972]/10 px-3 py-1 text-[10px] font-semibold text-[#c8e972] ring-1 ring-[#c8e972]/15">
            {profile.diet_type}
          </span>
          <MealForm />
        </div>
      </div>

      {/* Gauge Card */}
      <div className="saudi-pattern rounded-3xl bg-[#0a0a0a] px-4 pb-6 pt-4 ring-1 ring-white/[0.04]">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs text-[#555]">{lang === "ar" ? "بيانات اليوم" : "All Health Data"}</span>
          <span className="text-xs text-[#555]">{t(lang, "today")}</span>
        </div>
        <CalorieRing consumed={totalCalories} goal={profile.calorie_goal} />
        <div className="mt-8 pt-2">
          <MacroBar fat={totalFat} protein={totalProtein} carbs={totalCarbs}
            fatGoal={fatGoalG} proteinGoal={proteinGoalG} carbsGoal={carbsGoalG} />
        </div>
      </div>

      {/* Meals */}
      <div>
        <h2 className="mb-3 text-sm font-semibold">{t(lang, "todaysMeals")}</h2>
        <MealList meals={todayMeals} />
      </div>
    </div>
  );
}
