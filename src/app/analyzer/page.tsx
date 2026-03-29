"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { VideoAnalysisResult, MealType } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Video, Search, Flame, Droplets, Beef, Wheat, Plus, AlertCircle, BookmarkPlus, Loader2, ChefHat, Pencil, Scale } from "lucide-react";

export default function AnalyzerPage() {
  const { lang, user, addMeal, addRecipe } = useStore();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VideoAnalysisResult | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [videoTitle, setVideoTitle] = useState("");
  const [savingRecipe, setSavingRecipe] = useState(false);
  const [recipeSaved, setRecipeSaved] = useState(false);

  // Add-to-log dialog
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [grams, setGrams] = useState("300");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [adding, setAdding] = useState(false);

  const mealTypes: { value: MealType; label: string; emoji: string }[] = [
    { value: "breakfast", label: t(lang, "breakfast"), emoji: "☀️" },
    { value: "lunch", label: t(lang, "lunch"), emoji: "🍽️" },
    { value: "dinner", label: t(lang, "dinner"), emoji: "🌙" },
    { value: "snack", label: t(lang, "snack"), emoji: "🍪" },
  ];

  const dishName = editedName || result?.meal_name || "";

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true); setResult(null); setRecipeSaved(false); setEditedName(""); setEditingName(false);
    try {
      const res = await fetch("/api/analyze-video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (data.error) toast.error(data.error);
      else { setResult(data.analysis); setVideoTitle(data.videoTitle); setEditedName(data.analysis.meal_name); }
    } catch { toast.error("Failed to analyze video"); }
    setLoading(false);
  }

  // Calculate macros based on grams (assume analysis = 300g serving)
  const baseServing = 300;
  const ratio = Number(grams) / baseServing || 0;
  const previewCals = result ? Math.round(result.calories * ratio) : 0;
  const previewFat = result ? Math.round(result.fat_g * ratio * 10) / 10 : 0;
  const previewProtein = result ? Math.round(result.protein_g * ratio * 10) / 10 : 0;
  const previewCarbs = result ? Math.round(result.carbs_g * ratio * 10) / 10 : 0;

  async function handleAddToLog() {
    if (!result || !user) return;
    setAdding(true);
    const supabase = createClient();
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase.from("meals").insert({
      user_id: user.id, meal_name: `${dishName} (${grams}g)`,
      calories: previewCals, fat_g: previewFat, protein_g: previewProtein, carbs_g: previewCarbs,
      meal_type: mealType, source: "video", video_url: url, logged_at: today,
    }).select().single();
    setAdding(false);
    if (error) toast.error("Failed to add meal");
    else { addMeal(data); toast.success(`${dishName} added!`); setShowAddDialog(false); }
  }

  async function handleSaveRecipe() {
    if (!result || !user) return;
    setSavingRecipe(true);
    const supabase = createClient();
    const calsPer100 = Math.round(result.calories / (baseServing / 100));
    const { data, error } = await supabase.from("recipes").insert({
      user_id: user.id, recipe_name: dishName,
      calories_per_100g: calsPer100,
      fat_per_100g: Math.round(result.fat_g / (baseServing / 100) * 10) / 10,
      protein_per_100g: Math.round(result.protein_g / (baseServing / 100) * 10) / 10,
      carbs_per_100g: Math.round(result.carbs_g / (baseServing / 100) * 10) / 10,
      total_calories: result.calories, total_fat_g: result.fat_g,
      total_protein_g: result.protein_g, total_carbs_g: result.carbs_g,
      default_serving_g: baseServing, video_url: url, video_title: videoTitle,
      confidence_level: result.confidence_level, reasoning: result.reasoning,
    }).select().single();
    setSavingRecipe(false);
    if (error) toast.error("Failed to save");
    else { addRecipe(data); setRecipeSaved(true); toast.success("Saved to cookbook!"); }
  }

  const confColors = { low: "bg-red-500/10 text-red-400 border-red-500/20", medium: "bg-amber-500/10 text-amber-400 border-amber-500/20", high: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };

  return (
    <div className="animate-fade-up space-y-5 p-4 pt-10" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Video className="h-6 w-6 text-[#c8e972]" />{t(lang, "videoAnalyzer")}</h1>
        <p className="text-sm text-[#555]">{t(lang, "pasteUrl")}</p>
      </div>

      <div className="rounded-3xl bg-[#111] p-4 ring-1 ring-white/[0.04]">
        <form onSubmit={handleAnalyze} className="flex gap-2">
          <div className="relative flex-1">
            <Video className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444]" />
            <Input placeholder="https://youtube.com/watch?v=..." value={url} onChange={(e) => setUrl(e.target.value)}
              className="rounded-2xl border-white/[0.06] bg-white/[0.03] pl-9 text-sm" required />
          </div>
          <button type="submit" disabled={loading}
            className="flex items-center gap-1.5 rounded-2xl bg-[#c8e972] px-4 py-2 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-95 disabled:opacity-50">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </button>
        </form>
      </div>

      {loading && (
        <div className="space-y-3 rounded-3xl bg-[#c8e972]/[0.05] p-5 ring-1 ring-[#c8e972]/10">
          <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin text-[#c8e972]" /><span className="text-sm text-[#c8e972]/70">{t(lang, "analyzing")}</span></div>
          <Skeleton className="h-6 w-3/4" /><Skeleton className="h-20 w-full" />
        </div>
      )}

      {result && (
        <div className="space-y-4 rounded-3xl bg-[#111] p-5 ring-1 ring-white/[0.04]">
          {/* Editable name */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {editingName ? (
                <Input value={editedName} onChange={(e) => setEditedName(e.target.value)} autoFocus dir="auto"
                  onBlur={() => setEditingName(false)} onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                  className="rounded-xl border-[#c8e972]/30 bg-[#c8e972]/5 text-base font-semibold" />
              ) : (
                <button onClick={() => setEditingName(true)} className="group flex items-center gap-2 text-left">
                  <h3 className="text-lg font-semibold">{dishName}</h3>
                  <Pencil className="h-3.5 w-3.5 text-[#444] transition-colors group-hover:text-[#c8e972]" />
                </button>
              )}
              {videoTitle && <p className="mt-0.5 text-xs text-[#444] line-clamp-1">From: {videoTitle}</p>}
            </div>
            <Badge variant="outline" className={`rounded-xl ${confColors[result.confidence_level]}`}>{result.confidence_level}</Badge>
          </div>

          {/* Macros */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: Flame, val: result.calories, label: t(lang, "kcal"), color: "text-orange-400", bg: "bg-orange-500/10 ring-orange-500/10" },
              { icon: Droplets, val: result.fat_g, label: `${t(lang, "fat")} (g)`, color: "text-amber-400", bg: "bg-amber-500/10 ring-amber-500/10" },
              { icon: Beef, val: result.protein_g, label: `${t(lang, "protein")} (g)`, color: "text-emerald-400", bg: "bg-emerald-500/10 ring-emerald-500/10" },
              { icon: Wheat, val: result.carbs_g, label: `${t(lang, "carbs")} (g)`, color: "text-[#c8e972]", bg: "bg-[#c8e972]/10 ring-[#c8e972]/10" },
            ].map((m, i) => (
              <div key={i} className={`rounded-2xl p-3 text-center ring-1 ${m.bg}`}>
                <m.icon className={`mx-auto h-4 w-4 ${m.color}`} />
                <p className="mt-1 text-lg font-bold">{m.val}</p>
                <p className="text-[10px] text-[#555]">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Reasoning */}
          <div className="rounded-2xl bg-black/30 p-3">
            <div className="mb-1.5 flex items-center gap-1 text-xs text-[#555]"><AlertCircle className="h-3 w-3" />AI Reasoning</div>
            <p className="text-sm leading-relaxed text-[#888]">{result.reasoning}</p>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button onClick={() => setShowAddDialog(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#c8e972] py-3 text-sm font-semibold text-black shadow-lg shadow-[#c8e972]/15 transition-all hover:opacity-90 active:scale-[0.98]">
              <Plus className="h-4 w-4" />{t(lang, "addToLog")}
            </button>
            <button onClick={handleSaveRecipe} disabled={savingRecipe || recipeSaved}
              className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-all active:scale-[0.98] ${recipeSaved ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20" : "bg-white/[0.04] text-[#888] ring-1 ring-white/[0.06] hover:bg-white/[0.08]"}`}>
              {savingRecipe ? <Loader2 className="h-4 w-4 animate-spin" /> : recipeSaved ? <ChefHat className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
              {recipeSaved ? t(lang, "saved") : t(lang, "saveToBook")}
            </button>
          </div>
        </div>
      )}

      {!loading && !result && (
        <div className="rounded-3xl border border-dashed border-[#222] p-10 text-center">
          <Video className="mx-auto h-12 w-12 text-[#333]" />
          <p className="mt-3 text-sm text-[#555]">{t(lang, "analyzeAnyMeal")}</p>
          <p className="mt-1 text-xs text-[#444]">{t(lang, "analyzeDesc")}</p>
        </div>
      )}

      {/* Gram input dialog before adding to log */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="mx-4 max-w-sm rounded-3xl border-white/[0.06] bg-[#111] p-5">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Scale className="h-5 w-5 text-[#c8e972]" />{t(lang, "howManyGrams")}</DialogTitle>
          </DialogHeader>
          {result && (
            <div className="space-y-4">
              <p className="text-sm text-[#888]">{dishName}</p>
              <div className="space-y-2">
                <Label className="text-xs text-[#666]">{t(lang, "amount")}</Label>
                <Input type="number" min={1} value={grams} onChange={(e) => setGrams(e.target.value)}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-center text-lg font-bold" autoFocus />
                <div className="flex gap-2">
                  {[100, 150, 200, 300, 400].map((g) => (
                    <button key={g} onClick={() => setGrams(String(g))}
                      className={`flex-1 rounded-xl py-1.5 text-xs transition-all ${grams === String(g) ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#555] hover:bg-white/[0.06]"}`}>
                      {g}g
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: previewCals, label: t(lang, "kcal"), color: "text-orange-400" },
                  { val: `${previewFat}g`, label: t(lang, "fat"), color: "text-amber-400" },
                  { val: `${previewProtein}g`, label: t(lang, "protein"), color: "text-emerald-400" },
                  { val: `${previewCarbs}g`, label: t(lang, "carbs"), color: "text-[#c8e972]" },
                ].map((m, i) => (
                  <div key={i} className="rounded-xl bg-black/30 p-2 text-center">
                    <p className={`text-sm font-bold ${m.color}`}>{m.val}</p>
                    <p className="text-[10px] text-[#555]">{m.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {mealTypes.map((mt) => (
                  <button key={mt.value} onClick={() => setMealType(mt.value)}
                    className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] transition-all ${mealType === mt.value ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#555]"}`}>
                    <span>{mt.emoji}</span>{mt.label}
                  </button>
                ))}
              </div>
              <button onClick={handleAddToLog} disabled={adding}
                className="w-full rounded-2xl bg-[#c8e972] py-3 text-sm font-semibold text-black shadow-lg shadow-[#c8e972]/15 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                {adding ? t(lang, "adding") : `${t(lang, "addToLog")} — ${previewCals} ${t(lang, "kcal")}`}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
