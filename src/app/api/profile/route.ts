import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.from("user_profiles").select("*").eq("user_id", user.id).single();
  if (error && error.code !== "PGRST116") return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const { data, error } = await supabase
    .from("user_profiles")
    .upsert({
      user_id: user.id,
      calorie_goal: body.calorie_goal,
      diet_type: body.diet_type,
      fat_pct: body.fat_pct,
      protein_pct: body.protein_pct,
      carbs_pct: body.carbs_pct,
      gender: body.gender ?? null,
      height_cm: body.height_cm ?? null,
      weight_kg: body.weight_kg ?? null,
      muscle_mass_kg: body.muscle_mass_kg ?? null,
      fat_percentage: body.fat_percentage ?? null,
      target_weight_kg: body.target_weight_kg ?? null,
      target_muscle_mass_kg: body.target_muscle_mass_kg ?? null,
      goal_weeks: body.goal_weeks ?? 12,
      suggested_calories: body.suggested_calories ?? null,
      language: body.language ?? "en",
    }, { onConflict: "user_id" })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}
