import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { gender, height_cm, weight_kg, fat_percentage, target_weight_kg, goal_weeks, diet_type } = body;

    if (!weight_kg || !height_cm || !target_weight_kg) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const age = 30;
    const h = Number(height_cm);
    const w = Number(weight_kg);
    const tw = Number(target_weight_kg);
    const weeks = Math.max(Number(goal_weeks) || 12, 1);
    const fatPct = fat_percentage ? Number(fat_percentage) : null;

    // BMR: Mifflin-St Jeor
    let bmr: number;
    if (gender === "female") {
      bmr = 10 * w + 6.25 * h - 5 * age - 161;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * age + 5;
    }

    // Katch-McArdle if body fat is provided
    if (fatPct && fatPct > 0 && fatPct < 60) {
      const lbm = w * (1 - fatPct / 100);
      bmr = 370 + 21.6 * lbm;
    }

    const tdee = Math.round(bmr * 1.55);

    // Weight change math
    const weightDiff = tw - w;
    const totalCalorieDiff = weightDiff * 7700;
    const dailyAdjustment = Math.round(totalCalorieDiff / (weeks * 7));
    const rawSuggested = tdee + dailyAdjustment;

    // Safety bounds
    const minCals = gender === "female" ? 1200 : 1500;
    let suggested = rawSuggested;
    let warnings = "";
    let clamped = false;

    if (suggested < minCals) {
      // Calculate how many weeks it would ACTUALLY take at the safe minimum
      const safeDeficit = tdee - minCals;
      const safeWeeks = safeDeficit > 0 ? Math.ceil(Math.abs(totalCalorieDiff) / (safeDeficit * 7)) : 999;
      warnings = `Your goal needs ${rawSuggested} kcal/day which is dangerously low. Safe minimum is ${minCals} kcal. At ${minCals} kcal/day you'd reach your goal in ~${safeWeeks} weeks instead of ${weeks}.`;
      suggested = minCals;
      clamped = true;
    } else if (suggested > tdee + 1000) {
      warnings = "Very aggressive surplus. Consider a longer timeline for healthier gains.";
      suggested = tdee + 1000;
      clamped = true;
    }

    const weeklyChangeKg = Math.round(((suggested - tdee) * 7) / 7700 * 100) / 100;

    // Macros based on diet
    let macros = { fat_pct: 30, protein_pct: 35, carbs_pct: 35 };
    switch (diet_type) {
      case "Keto": macros = { fat_pct: 70, protein_pct: 25, carbs_pct: 5 }; break;
      case "Carnivore": macros = { fat_pct: 65, protein_pct: 33, carbs_pct: 2 }; break;
      case "Mediterranean": macros = { fat_pct: 35, protein_pct: 25, carbs_pct: 40 }; break;
      case "TDEE": macros = { fat_pct: 25, protein_pct: 30, carbs_pct: 45 }; break;
      case "Intermittent Fasting": macros = { fat_pct: 30, protein_pct: 35, carbs_pct: 35 }; break;
    }
    if (weightDiff < 0) {
      macros.protein_pct = Math.min(macros.protein_pct + 5, 45);
      macros.carbs_pct = 100 - macros.fat_pct - macros.protein_pct;
    }

    const deficitOrSurplus = suggested - tdee;
    const explanation = weightDiff < 0
      ? `TDEE: ${tdee} kcal. Daily deficit: ${Math.abs(deficitOrSurplus)} kcal → lose ~${Math.abs(weeklyChangeKg)} kg/week. ${clamped ? `Timeline extended for safety.` : `Target: ${Math.abs(Math.round(weightDiff * 10) / 10)} kg loss in ${weeks} weeks.`}`
      : weightDiff > 0
      ? `TDEE: ${tdee} kcal. Daily surplus: ${deficitOrSurplus} kcal → gain ~${weeklyChangeKg} kg/week over ${weeks} weeks.`
      : `You're at your target weight. Eating at maintenance (TDEE ${tdee} kcal).`;

    return NextResponse.json({
      suggestion: {
        suggested_calories: Math.round(suggested),
        bmr: Math.round(bmr),
        tdee,
        daily_deficit_or_surplus: deficitOrSurplus,
        raw_unclamped: Math.round(rawSuggested),
        macro_suggestion: macros,
        explanation,
        weekly_weight_change_kg: weeklyChangeKg,
        warnings,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
