// Built-in nutrition database for common foods
// Values per 1 unit (piece, cup, etc.) or per 100g
// Source: USDA FoodData Central

interface FoodEntry {
  names: string[]; // English + Arabic aliases
  per: "piece" | "100g" | "cup" | "slice" | "tbsp";
  calories: number;
  fat_g: number;
  protein_g: number;
  carbs_g: number;
  typical_weight_g?: number; // weight of one unit in grams
}

export const FOOD_DB: FoodEntry[] = [
  // Eggs
  { names: ["egg", "eggs", "boiled egg", "بيض", "بيضة", "بيض مسلوق"], per: "piece", calories: 72, fat_g: 5.0, protein_g: 6.3, carbs_g: 0.4, typical_weight_g: 50 },
  { names: ["scrambled egg", "scrambled eggs", "بيض مقلي", "بيض مخفوق"], per: "piece", calories: 102, fat_g: 7.5, protein_g: 6.8, carbs_g: 1.0, typical_weight_g: 61 },
  { names: ["fried egg", "بيض مقلي بالزيت"], per: "piece", calories: 92, fat_g: 7.0, protein_g: 6.3, carbs_g: 0.4, typical_weight_g: 46 },
  { names: ["omelette", "omelet", "أومليت"], per: "piece", calories: 154, fat_g: 12.0, protein_g: 11.0, carbs_g: 0.7, typical_weight_g: 78 },

  // Bread
  { names: ["bread", "toast", "خبز", "توست", "خبز أبيض"], per: "slice", calories: 79, fat_g: 1.0, protein_g: 2.7, carbs_g: 15.0, typical_weight_g: 30 },
  { names: ["arabic bread", "pita", "خبز عربي", "خبز صاج"], per: "piece", calories: 165, fat_g: 0.7, protein_g: 5.5, carbs_g: 33.4, typical_weight_g: 60 },
  { names: ["samoli", "صامولي"], per: "piece", calories: 180, fat_g: 2.5, protein_g: 6.0, carbs_g: 33.0, typical_weight_g: 65 },

  // Rice
  { names: ["rice", "white rice", "أرز", "أرز أبيض", "رز"], per: "100g", calories: 130, fat_g: 0.3, protein_g: 2.7, carbs_g: 28.2 },
  { names: ["kabsa rice", "كبسة", "أرز كبسة"], per: "100g", calories: 178, fat_g: 6.5, protein_g: 5.0, carbs_g: 25.0 },
  { names: ["mandi", "مندي"], per: "100g", calories: 170, fat_g: 5.5, protein_g: 8.0, carbs_g: 22.0 },

  // Chicken
  { names: ["chicken breast", "grilled chicken", "صدر دجاج", "دجاج مشوي", "صدور دجاج"], per: "100g", calories: 165, fat_g: 3.6, protein_g: 31.0, carbs_g: 0 },
  { names: ["chicken thigh", "فخذ دجاج", "ورك دجاج"], per: "100g", calories: 209, fat_g: 10.9, protein_g: 26.0, carbs_g: 0 },
  { names: ["fried chicken", "دجاج مقلي", "بروستد"], per: "piece", calories: 294, fat_g: 18.0, protein_g: 24.0, carbs_g: 10.0, typical_weight_g: 140 },
  { names: ["shawarma chicken", "شاورما دجاج"], per: "piece", calories: 520, fat_g: 22.0, protein_g: 28.0, carbs_g: 50.0, typical_weight_g: 250 },

  // Meat
  { names: ["beef", "ground beef", "لحم بقر", "لحم مفروم"], per: "100g", calories: 250, fat_g: 17.0, protein_g: 26.0, carbs_g: 0 },
  { names: ["lamb", "لحم غنم", "لحم خروف", "ضأن"], per: "100g", calories: 258, fat_g: 18.0, protein_g: 25.0, carbs_g: 0 },
  { names: ["lamb chop", "ريش غنم", "ريش"], per: "piece", calories: 175, fat_g: 12.0, protein_g: 16.0, carbs_g: 0, typical_weight_g: 80 },
  { names: ["kebab", "كباب", "كفتة"], per: "piece", calories: 70, fat_g: 4.5, protein_g: 6.0, carbs_g: 1.0, typical_weight_g: 35 },

  // Fish
  { names: ["salmon", "سلمون"], per: "100g", calories: 208, fat_g: 13.0, protein_g: 20.0, carbs_g: 0 },
  { names: ["tuna", "تونة"], per: "100g", calories: 132, fat_g: 1.0, protein_g: 29.0, carbs_g: 0 },
  { names: ["shrimp", "روبيان", "جمبري"], per: "100g", calories: 99, fat_g: 0.3, protein_g: 24.0, carbs_g: 0.2 },

  // Dairy
  { names: ["milk", "حليب", "لبن"], per: "cup", calories: 149, fat_g: 8.0, protein_g: 8.0, carbs_g: 12.0, typical_weight_g: 244 },
  { names: ["yogurt", "زبادي", "روب"], per: "cup", calories: 100, fat_g: 2.6, protein_g: 17.0, carbs_g: 6.0, typical_weight_g: 245 },
  { names: ["cheese", "جبنة", "جبن"], per: "slice", calories: 113, fat_g: 9.0, protein_g: 7.0, carbs_g: 0.4, typical_weight_g: 28 },
  { names: ["labneh", "لبنة"], per: "100g", calories: 160, fat_g: 10.0, protein_g: 8.0, carbs_g: 10.0 },

  // Fruits
  { names: ["banana", "موز", "موزة"], per: "piece", calories: 105, fat_g: 0.4, protein_g: 1.3, carbs_g: 27.0, typical_weight_g: 118 },
  { names: ["apple", "تفاح", "تفاحة"], per: "piece", calories: 95, fat_g: 0.3, protein_g: 0.5, carbs_g: 25.0, typical_weight_g: 182 },
  { names: ["dates", "date", "تمر", "تمرة", "رطب"], per: "piece", calories: 23, fat_g: 0, protein_g: 0.2, carbs_g: 6.0, typical_weight_g: 8 },
  { names: ["orange", "برتقال", "برتقالة"], per: "piece", calories: 62, fat_g: 0.2, protein_g: 1.2, carbs_g: 15.0, typical_weight_g: 131 },

  // Vegetables
  { names: ["tomato", "طماطم", "بندورة"], per: "piece", calories: 22, fat_g: 0.2, protein_g: 1.1, carbs_g: 4.8, typical_weight_g: 123 },
  { names: ["cucumber", "خيار", "خيارة"], per: "piece", calories: 16, fat_g: 0.1, protein_g: 0.7, carbs_g: 3.6, typical_weight_g: 100 },
  { names: ["avocado", "أفوكادو"], per: "piece", calories: 322, fat_g: 29.0, protein_g: 4.0, carbs_g: 17.0, typical_weight_g: 200 },

  // Saudi/Arab dishes
  { names: ["foul", "فول", "فول مدمس"], per: "100g", calories: 110, fat_g: 4.0, protein_g: 7.0, carbs_g: 12.0 },
  { names: ["hummus", "حمص"], per: "100g", calories: 166, fat_g: 10.0, protein_g: 8.0, carbs_g: 14.0 },
  { names: ["falafel", "فلافل", "طعمية"], per: "piece", calories: 57, fat_g: 3.0, protein_g: 2.3, carbs_g: 5.4, typical_weight_g: 17 },
  { names: ["shawarma beef", "شاورما لحم"], per: "piece", calories: 600, fat_g: 28.0, protein_g: 32.0, carbs_g: 52.0, typical_weight_g: 280 },
  { names: ["mutabbaq", "مطبق"], per: "piece", calories: 380, fat_g: 18.0, protein_g: 14.0, carbs_g: 42.0, typical_weight_g: 150 },
  { names: ["sambusa", "سمبوسة", "سمبوسك"], per: "piece", calories: 110, fat_g: 5.5, protein_g: 4.0, carbs_g: 12.0, typical_weight_g: 40 },
  { names: ["jareesh", "جريش"], per: "100g", calories: 95, fat_g: 2.5, protein_g: 3.5, carbs_g: 16.0 },
  { names: ["margoog", "مرقوق"], per: "100g", calories: 120, fat_g: 4.0, protein_g: 6.0, carbs_g: 15.0 },

  // Beverages
  { names: ["arabic coffee", "قهوة عربية", "قهوة"], per: "cup", calories: 5, fat_g: 0, protein_g: 0.3, carbs_g: 1.0, typical_weight_g: 100 },
  { names: ["tea", "شاي", "كرك"], per: "cup", calories: 50, fat_g: 1.5, protein_g: 1.0, carbs_g: 8.0, typical_weight_g: 200 },
  { names: ["laban", "لبن عيران"], per: "cup", calories: 62, fat_g: 3.5, protein_g: 3.0, carbs_g: 4.5, typical_weight_g: 200 },

  // Common snacks
  { names: ["peanut butter", "زبدة فول سوداني"], per: "tbsp", calories: 94, fat_g: 8.0, protein_g: 4.0, carbs_g: 3.0, typical_weight_g: 16 },
  { names: ["almonds", "لوز"], per: "100g", calories: 579, fat_g: 50.0, protein_g: 21.0, carbs_g: 22.0 },
  { names: ["protein bar", "بروتين بار"], per: "piece", calories: 200, fat_g: 7.0, protein_g: 20.0, carbs_g: 22.0, typical_weight_g: 60 },
  { names: ["oats", "شوفان"], per: "100g", calories: 389, fat_g: 6.9, protein_g: 16.9, carbs_g: 66.3 },
];

export interface DBMatch {
  food: FoodEntry;
  matchedName: string;
}

export function findInDB(description: string): DBMatch | null {
  const lower = description.toLowerCase().trim();
  for (const food of FOOD_DB) {
    for (const name of food.names) {
      if (lower.includes(name.toLowerCase())) {
        return { food, matchedName: name };
      }
    }
  }
  return null;
}
