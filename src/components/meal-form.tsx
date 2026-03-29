"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import { MealType, MealEstimation } from "@/lib/types";
import { t } from "@/lib/translations";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Sparkles, Loader2, Flame, Droplets, Beef, Wheat, HelpCircle, History, RotateCcw } from "lucide-react";

interface ClarificationData {
  question_en: string;
  question_ar: string;
  unit_type: string;
  item_name: string;
}

interface RecentMeal {
  meal_name: string;
  calories: number;
  fat_g: number;
  protein_g: number;
  carbs_g: number;
  meal_type: MealType;
  count: number; // how many times logged
}

export function MealForm() {
  const { lang, addMeal, user } = useStore();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [estimating, setEstimating] = useState(false);
  const [estimation, setEstimation] = useState<MealEstimation | null>(null);
  const [saving, setSaving] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [fatG, setFatG] = useState("");
  const [proteinG, setProteinG] = useState("");
  const [carbsG, setCarbsG] = useState("");
  const [clarification, setClarification] = useState<ClarificationData | null>(null);
  const [quantityAnswer, setQuantityAnswer] = useState("");

  // Recent meals
  const [recentMeals, setRecentMeals] = useState<RecentMeal[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [showRecent, setShowRecent] = useState(true);

  const mealTypes: { value: MealType; label: string; emoji: string }[] = [
    { value: "breakfast", label: t(lang, "breakfast"), emoji: "☀️" },
    { value: "lunch", label: t(lang, "lunch"), emoji: "🍽️" },
    { value: "dinner", label: t(lang, "dinner"), emoji: "🌙" },
    { value: "snack", label: t(lang, "snack"), emoji: "🍪" },
  ];

  // Load recent meals when dialog opens
  useEffect(() => {
    if (!open || !user) return;
    async function loadRecent() {
      setLoadingRecent(true);
      const supabase = createClient();
      const { data } = await supabase
        .from("meals")
        .select("meal_name, calories, fat_g, protein_g, carbs_g, meal_type")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (data && data.length > 0) {
        // Deduplicate by meal_name, keeping the most recent and counting frequency
        const map = new Map<string, RecentMeal>();
        for (const m of data) {
          const key = m.meal_name.toLowerCase().trim();
          const existing = map.get(key);
          if (existing) {
            existing.count++;
          } else {
            map.set(key, {
              meal_name: m.meal_name,
              calories: m.calories,
              fat_g: Number(m.fat_g),
              protein_g: Number(m.protein_g),
              carbs_g: Number(m.carbs_g),
              meal_type: m.meal_type as MealType,
              count: 1,
            });
          }
        }
        // Sort by frequency (most logged first), take top 8
        const sorted = Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 8);
        setRecentMeals(sorted);
      }
      setLoadingRecent(false);
    }
    loadRecent();
  }, [open, user]);

  function reset() {
    setDescription(""); setEstimation(null); setManualMode(false); setClarification(null); setQuantityAnswer("");
    setMealName(""); setCalories(""); setFatG(""); setProteinG(""); setCarbsG(""); setMealType("lunch");
    setShowRecent(true);
  }

  async function handleQuickAdd(meal: RecentMeal) {
    if (!user) return;
    setSaving(true);
    const supabase = createClient();
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase.from("meals").insert({
      user_id: user.id, meal_name: meal.meal_name, calories: meal.calories,
      fat_g: meal.fat_g, protein_g: meal.protein_g, carbs_g: meal.carbs_g,
      meal_type: mealType, source: "manual", logged_at: today,
    }).select().single();
    setSaving(false);
    if (error) toast.error("Failed");
    else { addMeal(data); toast.success(`${meal.meal_name} ${lang === "ar" ? "أضيفت!" : "added!"}`); reset(); setOpen(false); }
  }

  async function handleEstimate(quantityInfo?: string) {
    if (!description.trim()) return;
    setEstimating(true); setEstimation(null); setShowRecent(false);
    try {
      const res = await fetch("/api/estimate-meal", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, quantity_info: quantityInfo || null }),
      });
      const data = await res.json();
      if (data.error) toast.error(data.error);
      else if (data.needs_clarification) setClarification(data.clarification);
      else { setEstimation(data.estimation); setClarification(null); }
    } catch { toast.error(lang === "ar" ? "فشل في التقدير" : "Failed to estimate"); }
    setEstimating(false);
  }

  async function handleQuantitySubmit() {
    if (!quantityAnswer.trim()) return;
    const info = `${quantityAnswer} ${clarification?.unit_type || ""} of ${clarification?.item_name || ""}`;
    setClarification(null);
    await handleEstimate(info);
  }

  async function handleSave() {
    if (!user) return;
    const name = estimation ? estimation.meal_name : mealName;
    const cals = estimation ? estimation.calories : Number(calories);
    const fat = estimation ? estimation.fat_g : Number(fatG) || 0;
    const protein = estimation ? estimation.protein_g : Number(proteinG) || 0;
    const carbs = estimation ? estimation.carbs_g : Number(carbsG) || 0;
    if (!name || !cals) { toast.error(lang === "ar" ? "أدخل تفاصيل الوجبة" : "Provide meal details"); return; }

    setSaving(true);
    const supabase = createClient();
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase.from("meals").insert({
      user_id: user.id, meal_name: name, calories: cals,
      fat_g: fat, protein_g: protein, carbs_g: carbs,
      meal_type: mealType, source: "manual", logged_at: today,
    }).select().single();
    setSaving(false);
    if (error) toast.error("Failed");
    else { addMeal(data); toast.success(`${name} ${lang === "ar" ? "أضيفت!" : "added!"}`); reset(); setOpen(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <button className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c8e972] text-black shadow-lg shadow-[#c8e972]/20 transition-all hover:scale-105 active:scale-95">
          <Plus className="h-5 w-5" strokeWidth={2.5} />
        </button>
      </DialogTrigger>
      <DialogContent className="mx-3 max-h-[85vh] max-w-[calc(100vw-24px)] overflow-y-auto rounded-3xl border-white/[0.06] bg-[#111] p-5 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t(lang, "addMeal")}</DialogTitle>
        </DialogHeader>

        {/* Meal Type */}
        <div className="grid grid-cols-4 gap-1.5">
          {mealTypes.map((mt) => (
            <button key={mt.value} onClick={() => setMealType(mt.value)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] transition-all ${mealType === mt.value ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#666]"}`}>
              <span className="text-sm">{mt.emoji}</span>{mt.label}
            </button>
          ))}
        </div>

        {!manualMode ? (
          <>
            {/* Recent Meals — Quick Add */}
            {showRecent && recentMeals.length > 0 && !estimating && !estimation && !clarification && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 px-1">
                  <History className="h-3.5 w-3.5 text-[#555]" />
                  <span className="text-xs font-medium text-[#555]">
                    {lang === "ar" ? "وجبات سابقة" : "Recent Meals"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentMeals.map((rm, i) => (
                    <button key={i} onClick={() => handleQuickAdd(rm)} disabled={saving}
                      className="flex items-center gap-1.5 rounded-2xl bg-white/[0.04] px-3 py-2 text-xs text-[#aaa] ring-1 ring-white/[0.04] transition-all hover:bg-[#c8e972]/10 hover:text-[#c8e972] hover:ring-[#c8e972]/20 active:scale-95 disabled:opacity-50">
                      <RotateCcw className="h-3 w-3 text-[#555]" />
                      <span className="max-w-[120px] truncate" dir="auto">{rm.meal_name}</span>
                      <span className="text-[10px] text-[#555]">{rm.calories}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loadingRecent && recentMeals.length === 0 && (
              <div className="flex justify-center py-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#333]" />
              </div>
            )}

            {/* Smart Input */}
            <div className="space-y-1.5">
              <Label className="text-xs text-[#666]">{t(lang, "describeWhatYouAte")}</Label>
              <div className="relative">
                <Input placeholder={t(lang, "mealPlaceholder")} value={description}
                  onChange={(e) => { setDescription(e.target.value); if (e.target.value) setShowRecent(false); else setShowRecent(true); }}
                  onKeyDown={(e) => e.key === "Enter" && !clarification && handleEstimate()}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] pr-10 text-sm" dir="auto" />
                <button onClick={() => handleEstimate()} disabled={estimating || !description.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-[#c8e972] p-1.5 text-black transition-all hover:opacity-80 disabled:opacity-30">
                  {estimating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Loading */}
            {estimating && (
              <div className="flex items-center gap-2 rounded-2xl bg-[#c8e972]/10 p-3">
                <Loader2 className="h-4 w-4 animate-spin text-[#c8e972]" />
                <span className="text-sm text-[#c8e972]/80">{lang === "ar" ? "جاري تحليل الوجبة..." : "Analyzing your meal..."}</span>
              </div>
            )}

            {/* Quantity Follow-up */}
            {clarification && !estimating && (
              <div className="space-y-3 rounded-2xl bg-violet-500/10 p-4 ring-1 ring-violet-500/20">
                <div className="flex items-start gap-2">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  <p className="text-sm text-violet-300">
                    {lang === "ar" ? clarification.question_ar : clarification.question_en}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Input value={quantityAnswer} onChange={(e) => setQuantityAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleQuantitySubmit()}
                    placeholder={lang === "ar" ? "مثال: 3" : "e.g. 3"}
                    className="rounded-xl border-violet-500/20 bg-violet-500/5 text-sm" dir="auto" autoFocus />
                  <button onClick={handleQuantitySubmit} disabled={!quantityAnswer.trim()}
                    className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-medium text-white transition-all hover:opacity-90 disabled:opacity-50">
                    {lang === "ar" ? "تحليل" : "Go"}
                  </button>
                </div>
              </div>
            )}

            {/* Estimation Result */}
            {estimation && (
              <div className="space-y-3 rounded-2xl bg-[#c8e972]/[0.06] p-4 ring-1 ring-[#c8e972]/10">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#c8e972]">{estimation.meal_name}</span>
                  <span className="text-[10px] text-[#666]">{estimation.serving_size}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { icon: Flame, val: estimation.calories, label: t(lang, "kcal"), color: "text-orange-400" },
                    { icon: Droplets, val: estimation.fat_g, label: t(lang, "fat"), color: "text-amber-400" },
                    { icon: Beef, val: estimation.protein_g, label: t(lang, "protein"), color: "text-emerald-400" },
                    { icon: Wheat, val: estimation.carbs_g, label: t(lang, "carbs"), color: "text-[#c8e972]" },
                  ].map((m, i) => (
                    <div key={i} className="rounded-xl bg-black/30 p-2 text-center">
                      <m.icon className={`mx-auto h-3 w-3 ${m.color}`} />
                      <p className="mt-0.5 text-sm font-bold">{m.val}</p>
                      <p className="text-[9px] text-[#555]">{m.label}</p>
                    </div>
                  ))}
                </div>
                {estimation.notes && <p className="text-[11px] text-[#666]">{estimation.notes}</p>}
                <button onClick={handleSave} disabled={saving}
                  className="w-full rounded-2xl bg-[#c8e972] py-2.5 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                  {saving ? (lang === "ar" ? "جاري الحفظ..." : "Saving...") : t(lang, "addToLog")}
                </button>
              </div>
            )}

            <button onClick={() => { setManualMode(true); setShowRecent(false); }} className="w-full text-center text-xs text-[#444] hover:text-[#888]">
              {t(lang, "orEnterManually")}
            </button>
          </>
        ) : (
          <>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#666]">{t(lang, "mealName")}</Label>
                <Input placeholder={t(lang, "mealName")} value={mealName} onChange={(e) => setMealName(e.target.value)}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" dir="auto" required />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#666]">{t(lang, "calories")} (kcal)</Label>
                <Input type="number" min={0} placeholder="450" value={calories} onChange={(e) => setCalories(e.target.value)}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" required />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: t(lang, "fat"), val: fatG, set: setFatG },
                  { label: t(lang, "protein"), val: proteinG, set: setProteinG },
                  { label: t(lang, "carbs"), val: carbsG, set: setCarbsG },
                ].map((m) => (
                  <div key={m.label} className="space-y-1">
                    <Label className="text-[10px] text-[#555]">{m.label} (g)</Label>
                    <Input type="number" min={0} step={0.1} placeholder="0" value={m.val}
                      onChange={(e) => m.set(e.target.value)} className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" />
                  </div>
                ))}
              </div>
              <button onClick={handleSave} disabled={saving || !mealName || !calories}
                className="w-full rounded-2xl bg-[#c8e972] py-2.5 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                {saving ? (lang === "ar" ? "جاري الحفظ..." : "Saving...") : t(lang, "addToLog")}
              </button>
            </div>
            <button onClick={() => setManualMode(false)} className="w-full text-center text-xs text-[#444] hover:text-[#888]">
              {t(lang, "backToSmart")}
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
