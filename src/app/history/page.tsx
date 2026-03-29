"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { createClient } from "@/lib/supabase/client";
import { Meal } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, TrendingUp, Zap, CalendarDays } from "lucide-react";
import { format, subDays, startOfDay, isSameDay, eachDayOfInterval } from "date-fns";
import { Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

interface DayData { date: Date; totalCalories: number; meals: Meal[] }

export default function HistoryPage() {
  const { profile, user, lang } = useStore();
  const [loading, setLoading] = useState(true);
  const [dayMap, setDayMap] = useState<Map<string, DayData>>(new Map());

  useEffect(() => {
    if (!user) return;
    async function load() {
      const supabase = createClient();
      const thirtyAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");
      const { data } = await supabase.from("meals").select("*").eq("user_id", user!.id).gte("logged_at", thirtyAgo).order("logged_at");
      const map = new Map<string, DayData>();
      if (data) for (const meal of data) {
        const key = meal.logged_at;
        const existing = map.get(key);
        if (existing) { existing.totalCalories += meal.calories; existing.meals.push(meal); }
        else map.set(key, { date: new Date(key + "T00:00:00"), totalCalories: meal.calories, meals: [meal] });
      }
      setDayMap(map); setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) return <div className="animate-fade-up space-y-4 p-4 pt-10"><Skeleton className="h-8 w-40 rounded-2xl" /><div className="grid grid-cols-3 gap-3"><Skeleton className="h-24 rounded-3xl" /><Skeleton className="h-24 rounded-3xl" /><Skeleton className="h-24 rounded-3xl" /></div><Skeleton className="h-48 rounded-3xl" /></div>;

  const goal = profile?.calorie_goal ?? 2000;
  const today = startOfDay(new Date());
  const days = eachDayOfInterval({ start: subDays(today, 29), end: today });
  const chartData = days.slice(-7).map((d) => {
    const dd = dayMap.get(format(d, "yyyy-MM-dd"));
    return { day: format(d, "EEE"), calories: dd?.totalCalories ?? 0, goal };
  });

  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const dd = dayMap.get(format(days[i], "yyyy-MM-dd"));
    if (dd && dd.totalCalories > 0 && dd.totalCalories <= goal * 1.1) streak++;
    else if (isSameDay(days[i], today) && !dd) continue;
    else break;
  }

  const daysWithData = Array.from(dayMap.values()).filter((d) => d.totalCalories > 0);
  const avg = daysWithData.length > 0 ? Math.round(daysWithData.reduce((s, d) => s + d.totalCalories, 0) / daysWithData.length) : 0;

  function getDayColor(date: Date) {
    const dd = dayMap.get(format(date, "yyyy-MM-dd"));
    if (!dd || dd.totalCalories === 0) return "bg-white/[0.03]";
    const r = dd.totalCalories / goal;
    if (r <= 0.9) return "bg-emerald-500/40";
    if (r <= 1.1) return "bg-amber-500/40";
    return "bg-red-500/40";
  }

  return (
    <div className="animate-fade-up space-y-5 p-4 pt-10" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><CalendarDays className="h-6 w-6 text-blue-400" />{t(lang, "historyTitle")}</h1>
        <p className="text-sm text-[#555]">{t(lang, "yourNutritionJourney")}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-orange-500/10 p-4 text-center ring-1 ring-orange-500/10">
          <Flame className="mx-auto h-5 w-5 text-orange-400" />
          <p className="mt-1 text-2xl font-bold">{avg}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "avgKcal")}</p>
        </div>
        <div className="rounded-3xl bg-amber-500/10 p-4 text-center ring-1 ring-amber-500/10">
          <Zap className="mx-auto h-5 w-5 text-amber-400" />
          <p className="mt-1 text-2xl font-bold">{streak}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "dayStreak")}</p>
        </div>
        <div className="rounded-3xl bg-emerald-500/10 p-4 text-center ring-1 ring-emerald-500/10">
          <TrendingUp className="mx-auto h-5 w-5 text-emerald-400" />
          <p className="mt-1 text-2xl font-bold">{daysWithData.length}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "daysLogged")}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
        <h3 className="mb-3 text-sm font-semibold">{t(lang, "last30Days")}</h3>
        <div className="grid grid-cols-7 gap-1.5">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (<div key={i} className="text-center text-[10px] text-[#555]">{d}</div>))}
          {Array.from({ length: (days[0].getDay() + 6) % 7 }).map((_, i) => (<div key={`p-${i}`} />))}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dd = dayMap.get(key);
            return (
              <div key={key} className={`flex aspect-square items-center justify-center rounded-lg text-xs font-medium ${getDayColor(day)} ${isSameDay(day, today) ? "ring-2 ring-[#c8e972]" : ""}`}
                title={`${format(day, "MMM d")}: ${dd?.totalCalories ?? 0} kcal`}>{day.getDate()}</div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-[10px] text-[#555]">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-emerald-500/40" />{t(lang, "underGoal")}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-500/40" />{t(lang, "nearGoal")}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-red-500/40" />{t(lang, "overGoal")}</span>
        </div>
      </div>

      <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
        <h3 className="mb-3 text-sm font-semibold">{t(lang, "weeklyTrend")}</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs><linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c8e972" stopOpacity={0.3} /><stop offset="95%" stopColor="#c8e972" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#555" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#555" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "16px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="goal" stroke="#555" strokeDasharray="5 5" dot={false} strokeWidth={1} />
              <Area type="monotone" dataKey="calories" stroke="#c8e972" strokeWidth={2.5} fill="url(#cGrad)" dot={{ r: 4, fill: "#c8e972", strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
