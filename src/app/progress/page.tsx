"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { WorkoutType } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Activity, Dumbbell, Flame, Scale, Plus, Trash2, TrendingDown, TrendingUp, Minus, Loader2 } from "lucide-react";
import { format, subDays } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const workoutTypes: { value: WorkoutType; label: string; emoji: string }[] = [
  { value: "cardio", label: "Cardio", emoji: "🏃" },
  { value: "strength", label: "Strength", emoji: "🏋️" },
  { value: "flexibility", label: "Flex", emoji: "🧘" },
  { value: "sports", label: "Sports", emoji: "⚽" },
  { value: "other", label: "Other", emoji: "💪" },
];

export default function ProgressPage() {
  const { user, lang, todayMeals, todayWorkouts, addWorkout, removeWorkout, weightLogs, setWeightLogs, addWeightLog, setTodayWorkouts } = useStore();
  const [loading, setLoading] = useState(true);

  // Workout form
  const [showWorkoutForm, setShowWorkoutForm] = useState(false);
  const [wName, setWName] = useState("");
  const [wType, setWType] = useState<WorkoutType>("cardio");
  const [wDuration, setWDuration] = useState("30");
  const [wCalories, setWCalories] = useState("200");
  const [wSaving, setWSaving] = useState(false);

  // Weight form
  const [showWeightForm, setShowWeightForm] = useState(false);
  const [logWeight, setLogWeight] = useState("");
  const [logFat, setLogFat] = useState("");
  const [logMuscle, setLogMuscle] = useState("");
  const [wlSaving, setWlSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const supabase = createClient();
      const today = new Date().toISOString().split("T")[0];
      const thirtyAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

      const [workoutsRes, weightRes] = await Promise.all([
        supabase.from("workouts").select("*").eq("user_id", user!.id).eq("logged_at", today).order("created_at"),
        supabase.from("weight_logs").select("*").eq("user_id", user!.id).gte("logged_at", thirtyAgo).order("logged_at"),
      ]);

      if (workoutsRes.data) setTodayWorkouts(workoutsRes.data);
      if (weightRes.data) setWeightLogs(weightRes.data);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleAddWorkout() {
    if (!user || !wName) return;
    setWSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase.from("workouts").insert({
      user_id: user.id, workout_name: wName, workout_type: wType,
      duration_min: Number(wDuration) || 30, calories_burned: Number(wCalories) || 0,
      logged_at: new Date().toISOString().split("T")[0],
    }).select().single();
    setWSaving(false);
    if (error) toast.error("Failed to add workout");
    else { addWorkout(data); toast.success("Workout added!"); setShowWorkoutForm(false); setWName(""); }
  }

  async function handleDeleteWorkout(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from("workouts").delete().eq("id", id);
    if (error) toast.error("Failed"); else { removeWorkout(id); toast.success("Removed"); }
  }

  async function handleLogWeight() {
    if (!user || !logWeight) return;
    setWlSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase.from("weight_logs").insert({
      user_id: user.id, weight_kg: Number(logWeight),
      fat_percentage: logFat ? Number(logFat) : null,
      muscle_mass_kg: logMuscle ? Number(logMuscle) : null,
      logged_at: new Date().toISOString().split("T")[0],
    }).select().single();
    setWlSaving(false);
    if (error) toast.error("Failed"); else { addWeightLog(data); toast.success("Weight logged!"); setShowWeightForm(false); setLogWeight(""); }
  }

  const totalEaten = todayMeals.reduce((s, m) => s + m.calories, 0);
  const totalBurned = todayWorkouts.reduce((s, w) => s + w.calories_burned, 0);
  const netCalories = totalEaten - totalBurned;

  const weightChartData = weightLogs.map((w) => ({
    date: format(new Date(w.logged_at + "T00:00:00"), "MMM d"),
    weight: Number(w.weight_kg),
  }));

  if (loading) return <div className="animate-fade-up space-y-4 p-4 pt-10"><Skeleton className="h-8 w-40 rounded-2xl" /><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-48 rounded-3xl" /></div>;

  return (
    <div className="animate-fade-up space-y-5 p-4 pt-10" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Activity className="h-6 w-6 text-[#c8e972]" />{t(lang, "progressTitle")}</h1>
        <p className="text-sm text-[#555]">{t(lang, "yourJourney")}</p>
      </div>

      {/* Net Calories Card */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-[#e8f5e9]/10 p-4 text-center ring-1 ring-emerald-500/10">
          <Flame className="mx-auto h-5 w-5 text-emerald-400" />
          <p className="mt-1 text-2xl font-bold text-emerald-400">{totalEaten}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "eaten")}</p>
        </div>
        <div className="rounded-3xl bg-orange-500/10 p-4 text-center ring-1 ring-orange-500/10">
          <Dumbbell className="mx-auto h-5 w-5 text-orange-400" />
          <p className="mt-1 text-2xl font-bold text-orange-400">{totalBurned}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "burned")}</p>
        </div>
        <div className="rounded-3xl bg-[#c8e972]/10 p-4 text-center ring-1 ring-[#c8e972]/10">
          {netCalories > 0 ? <TrendingUp className="mx-auto h-5 w-5 text-[#c8e972]" /> : netCalories < 0 ? <TrendingDown className="mx-auto h-5 w-5 text-[#c8e972]" /> : <Minus className="mx-auto h-5 w-5 text-[#c8e972]" />}
          <p className="mt-1 text-2xl font-bold text-[#c8e972]">{netCalories}</p>
          <p className="text-[10px] text-[#555]">{t(lang, "net")}</p>
        </div>
      </div>

      {/* Workouts */}
      <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{t(lang, "todaysWorkouts")}</h3>
          <Dialog open={showWorkoutForm} onOpenChange={setShowWorkoutForm}>
            <DialogTrigger asChild>
              <button className="flex items-center gap-1 rounded-xl bg-[#c8e972]/15 px-3 py-1.5 text-xs font-medium text-[#c8e972]">
                <Plus className="h-3 w-3" />{t(lang, "addWorkout")}
              </button>
            </DialogTrigger>
            <DialogContent className="mx-4 max-w-sm rounded-3xl border-white/[0.06] bg-[#111] p-5">
              <DialogHeader><DialogTitle>{t(lang, "addWorkout")}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {workoutTypes.map((wt) => (
                    <button key={wt.value} type="button" onClick={() => setWType(wt.value)}
                      className={`rounded-2xl px-3 py-2 text-xs transition-all ${wType === wt.value ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#666]"}`}>
                      {wt.emoji} {wt.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-[#666]">{t(lang, "workoutName")}</Label>
                  <Input placeholder="e.g. Morning run" value={wName} onChange={(e) => setWName(e.target.value)} dir="auto"
                    className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label className="text-xs text-[#666]">{t(lang, "duration")}</Label>
                    <Input type="number" min={1} value={wDuration} onChange={(e) => setWDuration(e.target.value)} className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" /></div>
                  <div className="space-y-1"><Label className="text-xs text-[#666]">{t(lang, "caloriesBurned")}</Label>
                    <Input type="number" min={0} value={wCalories} onChange={(e) => setWCalories(e.target.value)} className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" /></div>
                </div>
                <button onClick={handleAddWorkout} disabled={wSaving || !wName}
                  className="w-full rounded-2xl bg-[#c8e972] py-2.5 text-sm font-semibold text-black transition-all hover:opacity-90 disabled:opacity-50">
                  {wSaving ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t(lang, "addWorkout")}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {todayWorkouts.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#444]">{t(lang, "noWorkouts")}</p>
        ) : (
          <div className="space-y-2">
            {todayWorkouts.map((w) => (
              <div key={w.id} className="group flex items-center justify-between rounded-2xl bg-black/30 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{w.workout_name}</p>
                  <p className="text-xs text-[#555]">{w.duration_min}min — {w.calories_burned} {t(lang, "kcal")} burned</p>
                </div>
                <button onClick={() => handleDeleteWorkout(w.id)} className="rounded-xl p-2 text-[#333] opacity-0 transition-all hover:text-red-400 group-hover:opacity-100">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weight Log */}
      <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{t(lang, "weightTrend")}</h3>
          <Dialog open={showWeightForm} onOpenChange={setShowWeightForm}>
            <DialogTrigger asChild>
              <button className="flex items-center gap-1 rounded-xl bg-[#c8e972]/15 px-3 py-1.5 text-xs font-medium text-[#c8e972]">
                <Scale className="h-3 w-3" />{t(lang, "logWeight")}
              </button>
            </DialogTrigger>
            <DialogContent className="mx-4 max-w-sm rounded-3xl border-white/[0.06] bg-[#111] p-5">
              <DialogHeader><DialogTitle>{t(lang, "logWeight")}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1"><Label className="text-xs text-[#666]">{t(lang, "weight")}</Label>
                  <Input type="number" step="0.1" placeholder="80.0" value={logWeight} onChange={(e) => setLogWeight(e.target.value)}
                    className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-center text-lg font-bold" autoFocus /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label className="text-xs text-[#666]">{t(lang, "fatPct")}</Label>
                    <Input type="number" step="0.1" placeholder="20" value={logFat} onChange={(e) => setLogFat(e.target.value)} className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" /></div>
                  <div className="space-y-1"><Label className="text-xs text-[#666]">{t(lang, "muscleMass")}</Label>
                    <Input type="number" step="0.1" placeholder="35" value={logMuscle} onChange={(e) => setLogMuscle(e.target.value)} className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" /></div>
                </div>
                <button onClick={handleLogWeight} disabled={wlSaving || !logWeight}
                  className="w-full rounded-2xl bg-[#c8e972] py-2.5 text-sm font-semibold text-black transition-all hover:opacity-90 disabled:opacity-50">
                  {wlSaving ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t(lang, "logWeight")}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {weightChartData.length > 1 ? (
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightChartData}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c8e972" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#c8e972" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#555" }} axisLine={false} tickLine={false} />
                <YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fontSize: 10, fill: "#555" }} axisLine={false} tickLine={false} width={35} />
                <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "16px", fontSize: "12px" }} />
                <Area type="monotone" dataKey="weight" stroke="#c8e972" strokeWidth={2} fill="url(#wGrad)" dot={{ r: 3, fill: "#c8e972", strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-[#444]">Log your weight to see trends</p>
        )}
      </div>
    </div>
  );
}
