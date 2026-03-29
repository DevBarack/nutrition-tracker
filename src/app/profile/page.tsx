"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { useRouter } from "next/navigation";
import { dietPresets, dietTypes } from "@/lib/diet-presets";
import { DietType, Language } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { LogOut, Loader2, Target, Flame, User2, Brain, Globe, ChevronDown, ChevronUp, Ruler, Crosshair, Clock } from "lucide-react";

const dietEmojis: Record<DietType, string> = {
  Keto: "🥑", "Intermittent Fasting": "⏰", Mediterranean: "🫒", TDEE: "📊", Carnivore: "🥩", Custom: "⚙️",
};

export default function ProfilePage() {
  const { profile, setProfile, isLoading, user, setUser, lang, setLang } = useStore();
  const router = useRouter();

  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [dietType, setDietType] = useState<DietType>("Custom");
  const [fatPct, setFatPct] = useState(30);
  const [proteinPct, setProteinPct] = useState(35);
  const [carbsPct, setCarbsPct] = useState(35);
  const [gender, setGender] = useState("male");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [muscleMass, setMuscleMass] = useState("");
  const [fatPercentage, setFatPercentage] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [targetMuscle, setTargetMuscle] = useState("");
  const [goalWeeks, setGoalWeeks] = useState("12");
  const [suggestedCalories, setSuggestedCalories] = useState<number | null>(null);
  const [suggestion, setSuggestion] = useState<{ explanation: string; warnings: string; bmr: number; tdee: number; raw: number; deficit: number; weeklyChange: number } | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [metricsExpanded, setMetricsExpanded] = useState(false);

  // Has the user already filled in body metrics?
  const hasMetrics = !!(profile?.height_cm && profile?.weight_kg);

  useEffect(() => {
    if (profile) {
      setCalorieGoal(profile.calorie_goal);
      setDietType(profile.diet_type);
      setFatPct(profile.fat_pct); setProteinPct(profile.protein_pct); setCarbsPct(profile.carbs_pct);
      setGender(profile.gender || "male");
      if (profile.height_cm) setHeightCm(String(profile.height_cm));
      if (profile.weight_kg) setWeightKg(String(profile.weight_kg));
      if (profile.muscle_mass_kg) setMuscleMass(String(profile.muscle_mass_kg));
      if (profile.fat_percentage) setFatPercentage(String(profile.fat_percentage));
      if (profile.target_weight_kg) setTargetWeight(String(profile.target_weight_kg));
      if (profile.target_muscle_mass_kg) setTargetMuscle(String(profile.target_muscle_mass_kg));
      if (profile.goal_weeks) setGoalWeeks(String(profile.goal_weeks));
      if (profile.suggested_calories) setSuggestedCalories(profile.suggested_calories);
      // Don't auto-expand if metrics already saved
      setMetricsExpanded(!profile.height_cm || !profile.weight_kg);
    } else {
      // First time — expand everything
      setMetricsExpanded(true);
    }
  }, [profile]);

  function handleDietChange(type: DietType) {
    setDietType(type);
    const preset = dietPresets[type];
    setFatPct(preset.fat_pct); setProteinPct(preset.protein_pct); setCarbsPct(preset.carbs_pct);
  }

  const macroTotal = fatPct + proteinPct + carbsPct;

  async function handleCalculate() {
    if (!weightKg || !heightCm || !targetWeight) {
      toast.error(lang === "ar" ? "أدخل الوزن والطول والوزن المستهدف" : "Fill in weight, height, and target weight"); return;
    }
    setCalculating(true);
    try {
      const res = await fetch("/api/suggest-calories", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender, height_cm: Number(heightCm), weight_kg: Number(weightKg),
          muscle_mass_kg: muscleMass ? Number(muscleMass) : null,
          fat_percentage: fatPercentage ? Number(fatPercentage) : null,
          target_weight_kg: Number(targetWeight),
          target_muscle_mass_kg: targetMuscle ? Number(targetMuscle) : null,
          goal_weeks: Number(goalWeeks), diet_type: dietType,
        }),
      });
      const data = await res.json();
      if (data.error) toast.error(data.error);
      else {
        const s = data.suggestion;
        setSuggestedCalories(s.suggested_calories);
        setCalorieGoal(s.suggested_calories);
        setSuggestion({ explanation: s.explanation, warnings: s.warnings, bmr: s.bmr, tdee: s.tdee, raw: s.raw_unclamped, deficit: s.daily_deficit_or_surplus, weeklyChange: s.weekly_weight_change_kg });
        if (s.macro_suggestion) {
          setFatPct(s.macro_suggestion.fat_pct);
          setProteinPct(s.macro_suggestion.protein_pct);
          setCarbsPct(s.macro_suggestion.carbs_pct);
        }
        toast.success(lang === "ar" ? "تم الحساب والتطبيق!" : "Calculated & applied!");
      }
    } catch { toast.error(lang === "ar" ? "فشل الحساب" : "Calculation failed"); }
    setCalculating(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (macroTotal !== 100) { toast.error(lang === "ar" ? "المجموع يجب أن يكون 100%" : "Macros must add up to 100%"); return; }
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        calorie_goal: calorieGoal, diet_type: dietType,
        fat_pct: fatPct, protein_pct: proteinPct, carbs_pct: carbsPct,
        gender, height_cm: heightCm ? Number(heightCm) : null,
        weight_kg: weightKg ? Number(weightKg) : null,
        muscle_mass_kg: muscleMass ? Number(muscleMass) : null,
        fat_percentage: fatPercentage ? Number(fatPercentage) : null,
        target_weight_kg: targetWeight ? Number(targetWeight) : null,
        target_muscle_mass_kg: targetMuscle ? Number(targetMuscle) : null,
        goal_weeks: Number(goalWeeks) || 12,
        suggested_calories: suggestedCalories,
        language: lang,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (data.error) toast.error(data.error);
    else { setProfile(data.profile); toast.success(lang === "ar" ? "تم الحفظ!" : "Saved!"); if (!profile) router.push("/"); }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null); setProfile(null);
    router.push("/login"); router.refresh();
  }

  if (isLoading) return <div className="animate-fade-up space-y-4 px-4 pt-10"><Skeleton className="h-8 w-48 rounded-2xl" /><Skeleton className="h-64 w-full rounded-3xl" /></div>;

  return (
    <div className="animate-fade-up space-y-4 px-4 pt-10 pb-4" dir={lang === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{profile ? t(lang, "profile") : t(lang, "getStarted")}</h1>
          {user && <p className="text-sm text-[#555]">{user.email}</p>}
        </div>
        <button onClick={handleSignOut} className="flex items-center gap-1.5 rounded-2xl bg-[#111] px-3 py-2 text-sm text-[#666] ring-1 ring-white/[0.04] hover:text-white">
          <LogOut className="h-4 w-4" />{t(lang, "signOut")}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Language Toggle */}
        <div className="flex items-center gap-2 rounded-3xl bg-[#111] p-4 ring-1 ring-white/[0.04]">
          <Globe className="h-5 w-5 text-[#c8e972]" />
          <span className="flex-1 text-sm font-semibold">{t(lang, "language")}</span>
          <div className="flex rounded-2xl bg-black/40 p-1">
            {(["en", "ar"] as Language[]).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)}
                className={`rounded-xl px-4 py-1.5 text-xs font-medium transition-all ${lang === l ? "bg-[#c8e972] text-black" : "text-[#666]"}`}>
                {l === "en" ? "English" : "العربية"}
              </button>
            ))}
          </div>
        </div>

        {/* Calorie Goal — Always visible at top */}
        <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
          <div className="mb-3 flex items-center gap-2"><Target className="h-5 w-5 text-[#c8e972]" /><Label className="text-sm font-semibold">{t(lang, "dailyCalorieGoal")}</Label></div>
          <Input type="number" min={800} max={10000} value={calorieGoal} onChange={(e) => setCalorieGoal(Number(e.target.value))}
            className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-center text-2xl font-bold" required />
          <p className="mt-2 text-center text-xs text-[#555]">{t(lang, "perDay")}</p>
        </div>

        {/* Diet Type */}
        <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
          <div className="mb-3 flex items-center gap-2"><Flame className="h-5 w-5 text-orange-400" /><Label className="text-sm font-semibold">{t(lang, "dietSystem")}</Label></div>
          <div className="grid grid-cols-2 gap-2">
            {dietTypes.map((type) => (
              <button key={type} type="button" onClick={() => handleDietChange(type)}
                className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm transition-all ${dietType === type ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#666] hover:bg-white/[0.06]"}`}>
                <span>{dietEmojis[type]}</span>{type}
              </button>
            ))}
          </div>
        </div>

        {/* Macro Split */}
        <div className="rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
          <div className="mb-3 flex items-center justify-between">
            <Label className="text-sm font-semibold">{t(lang, "macroSplit")}</Label>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${macroTotal === 100 ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>{macroTotal}%</span>
          </div>
          <div className="space-y-3">
            {[
              { label: t(lang, "fat"), value: fatPct, set: setFatPct, color: "bg-amber-500" },
              { label: t(lang, "protein"), value: proteinPct, set: setProteinPct, color: "bg-emerald-500" },
              { label: t(lang, "carbs"), value: carbsPct, set: setCarbsPct, color: "bg-[#c8e972]" },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full ${m.color}`} />
                <span className="w-16 text-sm text-[#888]">{m.label}</span>
                <Input type="number" min={0} max={100} value={m.value} onChange={(e) => m.set(Number(e.target.value))}
                  className="w-16 rounded-xl border-white/[0.06] bg-white/[0.03] text-center text-sm" />
                <span className="text-xs text-[#555]">%</span>
                <div className="flex-1"><div className="h-1.5 rounded-full bg-white/[0.04]"><div className={`h-full ${m.color} rounded-full transition-all`} style={{ width: `${m.value}%` }} /></div></div>
              </div>
            ))}
          </div>
        </div>

        {/* Body Metrics — Collapsible */}
        <div className="rounded-3xl bg-[#111] ring-1 ring-white/[0.04]">
          {/* Header / Toggle */}
          <button type="button" onClick={() => setMetricsExpanded(!metricsExpanded)}
            className="flex w-full items-center justify-between p-5">
            <div className="flex items-center gap-2">
              <User2 className="h-5 w-5 text-[#c8e972]" />
              <span className="text-sm font-semibold">{t(lang, "bodyMetrics")}</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Summary badges when collapsed */}
              {hasMetrics && !metricsExpanded && (
                <div className="flex items-center gap-1.5">
                  {weightKg && (
                    <span className="rounded-lg bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#888]">
                      {weightKg} kg
                    </span>
                  )}
                  {heightCm && (
                    <span className="rounded-lg bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#888]">
                      {heightCm} cm
                    </span>
                  )}
                  {targetWeight && (
                    <span className="rounded-lg bg-[#c8e972]/10 px-2 py-0.5 text-[10px] text-[#c8e972]">
                      → {targetWeight} kg
                    </span>
                  )}
                </div>
              )}
              {metricsExpanded ? <ChevronUp className="h-4 w-4 text-[#555]" /> : <ChevronDown className="h-4 w-4 text-[#555]" />}
            </div>
          </button>

          {/* Expanded metrics form */}
          {metricsExpanded && (
            <div className="space-y-4 px-5 pb-5">
              {/* Gender */}
              <div className="flex gap-2">
                {(["male", "female"] as const).map((g) => (
                  <button key={g} type="button" onClick={() => setGender(g)}
                    className={`flex-1 rounded-2xl py-2.5 text-sm transition-all ${gender === g ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#666]"}`}>
                    {g === "male" ? "👨 " : "👩 "}{t(lang, g)}
                  </button>
                ))}
              </div>

              {/* Current stats */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#666]">
                  <Ruler className="h-3 w-3" />{lang === "ar" ? "القياسات الحالية" : "Current Stats"}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: t(lang, "height"), val: heightCm, set: setHeightCm, ph: "175" },
                    { label: t(lang, "currentWeight"), val: weightKg, set: setWeightKg, ph: "80" },
                    { label: t(lang, "bodyFat"), val: fatPercentage, set: setFatPercentage, ph: "20" },
                    { label: t(lang, "muscleMassLabel"), val: muscleMass, set: setMuscleMass, ph: "35" },
                  ].map((f) => (
                    <div key={f.label} className="space-y-1">
                      <Label className="text-[10px] text-[#555]">{f.label}</Label>
                      <Input type="number" step="0.1" placeholder={f.ph} value={f.val}
                        onChange={(e) => f.set(e.target.value)} className="rounded-xl border-white/[0.06] bg-white/[0.03] text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Target */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#666]">
                  <Crosshair className="h-3 w-3" />{lang === "ar" ? "الأهداف" : "Goals"}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: t(lang, "targetWeight"), val: targetWeight, set: setTargetWeight, ph: "75" },
                    { label: t(lang, "targetMuscle"), val: targetMuscle, set: setTargetMuscle, ph: "38" },
                  ].map((f) => (
                    <div key={f.label} className="space-y-1">
                      <Label className="text-[10px] text-[#555]">{f.label}</Label>
                      <Input type="number" step="0.1" placeholder={f.ph} value={f.val}
                        onChange={(e) => f.set(e.target.value)} className="rounded-xl border-white/[0.06] bg-white/[0.03] text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#666]">
                  <Clock className="h-3 w-3" />{t(lang, "goalTimeline")}
                </p>
                <div className="flex items-center gap-2">
                  <Input type="number" min={4} max={52} value={goalWeeks} onChange={(e) => setGoalWeeks(e.target.value)}
                    className="w-20 rounded-xl border-white/[0.06] bg-white/[0.03] text-center text-sm" />
                  <div className="flex gap-1">
                    {[8, 12, 16, 24].map((w) => (
                      <button key={w} type="button" onClick={() => setGoalWeeks(String(w))}
                        className={`rounded-xl px-3 py-1.5 text-xs transition-all ${goalWeeks === String(w) ? "bg-[#c8e972]/15 text-[#c8e972]" : "bg-white/[0.03] text-[#555]"}`}>
                        {w}w
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Calculate button */}
              <button type="button" onClick={handleCalculate} disabled={calculating}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                {calculating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                {t(lang, "calculateSuggested")}
              </button>

              {/* Suggestion result */}
              {suggestedCalories && suggestion && (
                <div className="space-y-3 rounded-2xl bg-[#c8e972]/[0.06] p-4 ring-1 ring-[#c8e972]/10">
                  <div>
                    <p className="text-xs text-[#c8e972]/70">{t(lang, "suggestedIntake")}</p>
                    <p className="text-4xl font-bold text-[#c8e972]">{suggestedCalories} <span className="text-sm font-normal">{t(lang, "kcal")}/{lang === "ar" ? "يوم" : "day"}</span></p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-black/20 p-2 text-center">
                      <p className="text-lg font-bold">{suggestion.bmr}</p>
                      <p className="text-[10px] text-[#666]">BMR</p>
                    </div>
                    <div className="rounded-xl bg-black/20 p-2 text-center">
                      <p className="text-lg font-bold">{suggestion.tdee}</p>
                      <p className="text-[10px] text-[#666]">TDEE</p>
                    </div>
                    <div className="rounded-xl bg-black/20 p-2 text-center">
                      <p className={`text-lg font-bold ${suggestion.deficit < 0 ? "text-red-400" : suggestion.deficit > 0 ? "text-emerald-400" : ""}`}>
                        {suggestion.deficit > 0 ? "+" : ""}{suggestion.deficit}
                      </p>
                      <p className="text-[10px] text-[#666]">{lang === "ar" ? "فرق يومي" : "Daily ±"}</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#888]">{suggestion.explanation}</p>
                  {suggestion.weeklyChange !== 0 && (
                    <p className="text-xs text-[#c8e972]">
                      {lang === "ar" ? "التغيير الأسبوعي" : "Weekly change"}: {suggestion.weeklyChange > 0 ? "+" : ""}{suggestion.weeklyChange} kg
                    </p>
                  )}
                  {suggestion.warnings && (
                    <div className="rounded-xl bg-amber-500/10 p-3 ring-1 ring-amber-500/20">
                      <p className="text-xs text-amber-400">⚠️ {suggestion.warnings}</p>
                    </div>
                  )}
                  <p className="text-center text-[10px] text-[#555]">{lang === "ar" ? "تم تطبيق القيمة تلقائياً" : "Auto-applied to your calorie goal"}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save */}
        <button type="submit" disabled={saving || macroTotal !== 100}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#c8e972] py-3.5 text-sm font-semibold text-black shadow-lg shadow-[#c8e972]/20 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "..." : profile ? t(lang, "updateProfile") : t(lang, "startTracking")}
        </button>
      </form>
    </div>
  );
}
