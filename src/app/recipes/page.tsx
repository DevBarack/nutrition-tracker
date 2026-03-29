"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { Recipe, MealType } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ChefHat, Flame, Droplets, Beef, Wheat, Plus, Trash2, Video, Scale, ExternalLink } from "lucide-react";

export default function RecipesPage() {
  const { user, lang, recipes, setRecipes, addMeal } = useStore();
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [grams, setGrams] = useState("100");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [saving, setSaving] = useState(false);

  const mealTypes: { value: MealType; label: string; emoji: string }[] = [
    { value: "breakfast", label: t(lang, "breakfast"), emoji: "☀️" },
    { value: "lunch", label: t(lang, "lunch"), emoji: "🍽️" },
    { value: "dinner", label: t(lang, "dinner"), emoji: "🌙" },
    { value: "snack", label: t(lang, "snack"), emoji: "🍪" },
  ];

  useEffect(() => {
    if (!user) return;
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from("recipes").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (data) setRecipes(data);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from("recipes").delete().eq("id", id);
    if (error) toast.error("Failed"); else { setRecipes(recipes.filter((r) => r.id !== id)); toast.success("Removed"); }
  }

  const ratio = Number(grams) / 100 || 0;
  const prev = selectedRecipe ? {
    cals: Math.round(selectedRecipe.calories_per_100g * ratio),
    fat: Math.round(selectedRecipe.fat_per_100g * ratio * 10) / 10,
    protein: Math.round(selectedRecipe.protein_per_100g * ratio * 10) / 10,
    carbs: Math.round(selectedRecipe.carbs_per_100g * ratio * 10) / 10,
  } : { cals: 0, fat: 0, protein: 0, carbs: 0 };

  async function handleAddToLog() {
    if (!selectedRecipe || !user) return;
    setSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase.from("meals").insert({
      user_id: user.id, meal_name: `${selectedRecipe.recipe_name} (${grams}g)`,
      calories: prev.cals, fat_g: prev.fat, protein_g: prev.protein, carbs_g: prev.carbs,
      meal_type: mealType, source: "recipe", video_url: selectedRecipe.video_url,
      logged_at: new Date().toISOString().split("T")[0],
    }).select().single();
    setSaving(false);
    if (error) toast.error("Failed"); else { addMeal(data); toast.success("Added!"); setSelectedRecipe(null); }
  }

  if (loading) return <div className="animate-fade-up space-y-4 p-4 pt-10"><Skeleton className="h-8 w-48 rounded-2xl" /><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /></div>;

  return (
    <div className="animate-fade-up space-y-5 p-4 pt-10" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><ChefHat className="h-6 w-6 text-amber-400" />{t(lang, "myCookbook")}</h1>
        <p className="text-sm text-[#555]">{t(lang, "recipesFromVideo")}</p>
      </div>

      {recipes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#222] p-10 text-center">
          <ChefHat className="mx-auto h-12 w-12 text-[#333]" />
          <p className="mt-3 text-sm text-[#555]">{t(lang, "noRecipes")}</p>
          <p className="mt-1 text-xs text-[#444]">{t(lang, "analyzeToSave")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="rounded-3xl bg-[#111] p-4 ring-1 ring-white/[0.04]">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold">{recipe.recipe_name}</h3>
                  {recipe.video_title && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[#444]"><Video className="h-3 w-3" />{recipe.video_title}</p>
                  )}
                  {recipe.video_url && (
                    <a href={recipe.video_url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#c8e972] hover:underline">
                      <ExternalLink className="h-3 w-3" />Watch video
                    </a>
                  )}
                </div>
                <button onClick={() => handleDelete(recipe.id)} className="rounded-xl p-2 text-[#333] hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {[
                  { icon: Flame, val: recipe.calories_per_100g, label: "kcal/100g", color: "text-orange-400 bg-orange-500/10" },
                  { icon: Droplets, val: recipe.fat_per_100g, label: "fat/100g", color: "text-amber-400 bg-amber-500/10" },
                  { icon: Beef, val: recipe.protein_per_100g, label: "prot/100g", color: "text-emerald-400 bg-emerald-500/10" },
                  { icon: Wheat, val: recipe.carbs_per_100g, label: "carb/100g", color: "text-[#c8e972] bg-[#c8e972]/10" },
                ].map((m, i) => (
                  <div key={i} className={`rounded-xl p-2 text-center ${m.color.split(" ")[1]}`}>
                    <m.icon className={`mx-auto h-3.5 w-3.5 ${m.color.split(" ")[0]}`} />
                    <p className="mt-1 text-sm font-bold">{m.val}</p>
                    <p className="text-[10px] text-[#555]">{m.label}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => { setSelectedRecipe(recipe); setGrams(String(recipe.default_serving_g)); }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#c8e972]/10 py-2.5 text-sm font-medium text-[#c8e972] ring-1 ring-[#c8e972]/15 transition-all hover:bg-[#c8e972]/20 active:scale-[0.98]">
                <Plus className="h-4 w-4" />{t(lang, "addToToday")}
              </button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selectedRecipe} onOpenChange={(open) => !open && setSelectedRecipe(null)}>
        <DialogContent className="mx-4 max-w-sm rounded-3xl border-white/[0.06] bg-[#111] p-5">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Scale className="h-5 w-5 text-[#c8e972]" />{t(lang, "howMuchDidYouEat")}</DialogTitle></DialogHeader>
          {selectedRecipe && (
            <div className="space-y-4">
              <p className="text-sm text-[#888]">{selectedRecipe.recipe_name}</p>
              <div className="space-y-2">
                <Label className="text-xs text-[#666]">{t(lang, "amount")}</Label>
                <Input type="number" min={1} value={grams} onChange={(e) => setGrams(e.target.value)}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-center text-lg font-bold" autoFocus />
                <div className="flex gap-2">
                  {[50, 100, 150, 200, 300].map((g) => (
                    <button key={g} onClick={() => setGrams(String(g))}
                      className={`flex-1 rounded-xl py-1.5 text-xs ${grams === String(g) ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#555]"}`}>
                      {g}g
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: prev.cals, label: t(lang, "kcal"), color: "text-orange-400" },
                  { val: `${prev.fat}g`, label: t(lang, "fat"), color: "text-amber-400" },
                  { val: `${prev.protein}g`, label: t(lang, "protein"), color: "text-emerald-400" },
                  { val: `${prev.carbs}g`, label: t(lang, "carbs"), color: "text-[#c8e972]" },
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
                    className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] ${mealType === mt.value ? "bg-[#c8e972]/15 text-[#c8e972] ring-1 ring-[#c8e972]/30" : "bg-white/[0.03] text-[#555]"}`}>
                    <span>{mt.emoji}</span>{mt.label}
                  </button>
                ))}
              </div>
              <button onClick={handleAddToLog} disabled={saving}
                className="w-full rounded-2xl bg-[#c8e972] py-3 text-sm font-semibold text-black shadow-lg shadow-[#c8e972]/15 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                {saving ? "..." : `${t(lang, "addToLog")} — ${prev.cals} ${t(lang, "kcal")}`}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
