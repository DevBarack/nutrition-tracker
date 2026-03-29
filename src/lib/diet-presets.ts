import { DietType } from "./types";

export interface MacroPreset {
  fat_pct: number;
  protein_pct: number;
  carbs_pct: number;
}

export const dietPresets: Record<DietType, MacroPreset> = {
  Keto: { fat_pct: 70, protein_pct: 25, carbs_pct: 5 },
  "Intermittent Fasting": { fat_pct: 30, protein_pct: 35, carbs_pct: 35 },
  Mediterranean: { fat_pct: 35, protein_pct: 25, carbs_pct: 40 },
  TDEE: { fat_pct: 30, protein_pct: 30, carbs_pct: 40 },
  Carnivore: { fat_pct: 65, protein_pct: 33, carbs_pct: 2 },
  Custom: { fat_pct: 30, protein_pct: 35, carbs_pct: 35 },
};

export const dietTypes: DietType[] = [
  "Keto",
  "Intermittent Fasting",
  "Mediterranean",
  "TDEE",
  "Carnivore",
  "Custom",
];
