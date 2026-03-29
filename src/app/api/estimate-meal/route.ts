import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { findInDB } from "@/lib/nutrition-db";

export async function POST(req: NextRequest) {
  try {
    const { description, quantity_info } = await req.json();

    if (!description || description.trim().length < 2) {
      return NextResponse.json({ error: "Please describe your meal" }, { status: 400 });
    }

    // Step 1: Check built-in DB first for consistency
    const dbMatch = findInDB(description);

    if (dbMatch && !quantity_info) {
      const food = dbMatch.food;
      // If it's a countable item and no quantity specified, ask for quantity
      if (food.per === "piece" || food.per === "slice" || food.per === "cup" || food.per === "tbsp") {
        const unitLabels: Record<string, { en: string; ar: string }> = {
          piece: { en: "pieces", ar: "حبة/قطعة" },
          slice: { en: "slices", ar: "شريحة" },
          cup: { en: "cups", ar: "كوب" },
          tbsp: { en: "tablespoons", ar: "ملعقة" },
        };
        const unit = unitLabels[food.per] || { en: food.per, ar: food.per };
        return NextResponse.json({
          needs_clarification: true,
          clarification: {
            needs_clarification: true,
            question_en: `How many ${unit.en} of ${dbMatch.matchedName}?`,
            question_ar: `كم ${unit.ar} من ${dbMatch.matchedName}؟`,
            unit_type: food.per,
            item_name: dbMatch.matchedName,
          },
        });
      }
      // For per-100g items, ask for grams
      return NextResponse.json({
        needs_clarification: true,
        clarification: {
          needs_clarification: true,
          question_en: `How many grams of ${dbMatch.matchedName}?`,
          question_ar: `كم جرام من ${dbMatch.matchedName}؟`,
          unit_type: "grams",
          item_name: dbMatch.matchedName,
        },
      });
    }

    // Step 2: If DB match + quantity provided, calculate from DB (consistent!)
    if (dbMatch && quantity_info) {
      const food = dbMatch.food;
      const qty = parseFloat(quantity_info) || 1;
      let multiplier: number;

      if (food.per === "100g") {
        multiplier = qty / 100; // qty is in grams
      } else {
        multiplier = qty; // qty is number of pieces/slices/cups
      }

      return NextResponse.json({
        estimation: {
          meal_name: dbMatch.matchedName,
          calories: Math.round(food.calories * multiplier),
          fat_g: Math.round(food.fat_g * multiplier * 10) / 10,
          protein_g: Math.round(food.protein_g * multiplier * 10) / 10,
          carbs_g: Math.round(food.carbs_g * multiplier * 10) / 10,
          serving_size: food.per === "100g" ? `${qty}g` : `${qty} ${food.per}(s)`,
          notes: `Source: USDA nutrition database. ${food.typical_weight_g ? `1 ${food.per} ≈ ${food.typical_weight_g}g` : ""}`,
        },
      });
    }

    // Step 3: No DB match — use Claude AI (for complex/unknown foods)
    if (!quantity_info) {
      // Ask Claude if quantity clarification is needed
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      const clarifyMsg = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 512,
        system: `You are a nutrition assistant. The user described food. Check if quantity is specified.
Rules:
- If grams/weight specified (e.g. "200g chicken"): no clarification needed
- If countable items without count (eggs, falafel, dates): ask how many
- If no quantity at all: ask for grams or portion
- Support Arabic + English
Return ONLY JSON: { "needs_clarification": boolean, "question_en": string|null, "question_ar": string|null, "unit_type": "pieces"|"grams"|"ml"|null, "item_name": string|null }`,
        messages: [{ role: "user", content: description }],
      });
      const ct = clarifyMsg.content[0].type === "text" ? clarifyMsg.content[0].text : "";
      const cj = ct.match(/\{[\s\S]*\}/);
      if (cj) {
        const c = JSON.parse(cj[0]);
        if (c.needs_clarification) {
          return NextResponse.json({ needs_clarification: true, clarification: c });
        }
      }
    }

    // Step 4: Full estimation with Claude
    const fullDesc = quantity_info ? `${description} — Quantity: ${quantity_info}` : description;
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are a professional nutritionist. Estimate calories and macros for the described food.
Use USDA values. Be consistent: same food = same numbers every time.
Key references per 100g cooked: chicken breast 165kcal/31P/3.6F, white rice 130kcal/2.7P/0.3F/28C, salmon 208kcal/20P/13F.
1 large egg = 72kcal (scrambled with butter = 102kcal). Support Arabic food names.
Return ONLY JSON: { "meal_name": string, "calories": number, "fat_g": number, "protein_g": number, "carbs_g": number, "serving_size": string, "notes": string }`,
      messages: [{ role: "user", content: `Estimate: ${fullDesc}` }],
    });
    const rt = message.content[0].type === "text" ? message.content[0].text : "";
    const jm = rt.match(/\{[\s\S]*\}/);
    if (!jm) return NextResponse.json({ error: "Failed to parse" }, { status: 500 });
    return NextResponse.json({ estimation: JSON.parse(jm[0]) });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
