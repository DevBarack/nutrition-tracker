"use client";

import { useState } from "react";
import { Meal, MealType } from "@/lib/types";
import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Trash2, Video, Sparkles, UtensilsCrossed, Pencil, Loader2 } from "lucide-react";

const mealEmoji: Record<MealType, string> = {
  breakfast: "☀️", lunch: "🍽️", dinner: "🌙", snack: "🍪",
};

export function MealList({ meals }: { meals: Meal[] }) {
  const { removeMeal, lang, todayMeals, setTodayMeals } = useStore();

  // Edit state
  const [editing, setEditing] = useState<Meal | null>(null);
  const [editName, setEditName] = useState("");
  const [editCalories, setEditCalories] = useState("");
  const [editFat, setEditFat] = useState("");
  const [editProtein, setEditProtein] = useState("");
  const [editCarbs, setEditCarbs] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  function openEdit(meal: Meal) {
    setEditing(meal);
    setEditName(meal.meal_name);
    setEditCalories(String(meal.calories));
    setEditFat(String(meal.fat_g));
    setEditProtein(String(meal.protein_g));
    setEditCarbs(String(meal.carbs_g));
  }

  async function handleSaveEdit() {
    if (!editing) return;
    setEditSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase.from("meals")
      .update({
        meal_name: editName,
        calories: Number(editCalories),
        fat_g: Number(editFat),
        protein_g: Number(editProtein),
        carbs_g: Number(editCarbs),
      })
      .eq("id", editing.id)
      .select()
      .single();
    setEditSaving(false);
    if (error) toast.error("Failed to update");
    else {
      setTodayMeals(todayMeals.map((m) => m.id === editing.id ? data : m));
      toast.success(lang === "ar" ? "تم التعديل" : "Updated!");
      setEditing(null);
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from("meals").delete().eq("id", id);
    if (error) toast.error("Failed");
    else { removeMeal(id); toast.success(lang === "ar" ? "تم الحذف" : "Removed"); }
  }

  const grouped = meals.reduce<Record<MealType, Meal[]>>(
    (acc, meal) => { acc[meal.meal_type].push(meal); return acc; },
    { breakfast: [], lunch: [], dinner: [], snack: [] }
  );

  if (meals.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#222] p-10 text-center">
        <UtensilsCrossed className="mx-auto h-10 w-10 text-[#333]" />
        <p className="mt-3 text-sm text-[#555]">{t(lang, "noMealsToday")}</p>
        <p className="mt-1 text-xs text-[#444]">{t(lang, "tapToAdd")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4" dir={lang === "ar" ? "rtl" : "ltr"}>
        {(Object.entries(grouped) as [MealType, Meal[]][]).map(([type, typeMeals]) => {
          if (typeMeals.length === 0) return null;
          const totalCals = typeMeals.reduce((s, m) => s + m.calories, 0);
          return (
            <div key={type}>
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="flex items-center gap-2 text-sm font-semibold">{mealEmoji[type]} {t(lang, type)}</span>
                <span className="text-xs text-[#555]">{totalCals} {t(lang, "kcal")}</span>
              </div>
              <div className="space-y-2">
                {typeMeals.map((meal) => (
                  <div key={meal.id} className="group flex items-center justify-between rounded-2xl bg-[#111] px-4 py-3 ring-1 ring-white/[0.04] transition-all active:bg-white/[0.06]">
                    <button onClick={() => openEdit(meal)} className="flex-1 text-left" dir="auto">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{meal.meal_name}</span>
                        {meal.source === "video" && <Video className="h-3 w-3 text-[#c8e972]" />}
                        {meal.source === "recipe" && <Sparkles className="h-3 w-3 text-amber-400" />}
                      </div>
                      <div className="mt-0.5 flex gap-3 text-xs text-[#555]">
                        <span className="font-medium text-[#888]">{meal.calories} {t(lang, "kcal")}</span>
                        <span>F:{meal.fat_g}g</span>
                        <span>P:{meal.protein_g}g</span>
                        <span>C:{meal.carbs_g}g</span>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 opacity-0 transition-all group-hover:opacity-100">
                      <button onClick={() => openEdit(meal)} className="rounded-xl p-2 text-[#444] hover:text-[#c8e972]">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(meal.id)} className="rounded-xl p-2 text-[#444] hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Meal Dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="mx-3 max-w-[calc(100vw-24px)] rounded-3xl border-white/[0.06] bg-[#111] p-5 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-4 w-4 text-[#c8e972]" />
              {lang === "ar" ? "تعديل الوجبة" : "Edit Meal"}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#666]">{t(lang, "mealName")}</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} dir="auto"
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#666]">{t(lang, "calories")} (kcal)</Label>
                <Input type="number" value={editCalories} onChange={(e) => setEditCalories(e.target.value)}
                  className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: t(lang, "fat"), val: editFat, set: setEditFat },
                  { label: t(lang, "protein"), val: editProtein, set: setEditProtein },
                  { label: t(lang, "carbs"), val: editCarbs, set: setEditCarbs },
                ].map((m) => (
                  <div key={m.label} className="space-y-1">
                    <Label className="text-[10px] text-[#555]">{m.label} (g)</Label>
                    <Input type="number" step="0.1" value={m.val} onChange={(e) => m.set(e.target.value)}
                      className="rounded-2xl border-white/[0.06] bg-white/[0.03] text-sm" />
                  </div>
                ))}
              </div>
              <button onClick={handleSaveEdit} disabled={editSaving}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#c8e972] py-2.5 text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50">
                {editSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {editSaving ? "..." : lang === "ar" ? "حفظ التعديل" : "Save Changes"}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
