import React, { useState, useMemo } from "react";

// ─── TYPE DEFINITIONS ─────────────────────────────────────────────────────────

interface GroceryItem {
  id: number;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fiber: number;
  fat: number;
  potassium: number;
  phosphorus: number;
  sodium: number;
  calcium: number;
  iron: number;
  vitC: number;
  vitB6: number;
  magnesium: number;
  water: number;
  safetyTag: "safe" | "moderate" | "caution";
  note: string;
}

interface RecipeIngredient {
  groceryId: number;
  grams: number;
  name: string;
}

interface Recipe {
  id: number;
  name: string;
  servings: number;
  isDefault: boolean;
  ingredients: RecipeIngredient[];
}

interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fiber: number;
  fat: number;
  potassium: number;
  phosphorus: number;
  sodium: number;
  calcium: number;
  iron: number;
  vitC: number;
  vitB6: number;
  magnesium: number;
}

interface DailyLimits {
  potassium: number;
  phosphorus: number;
  sodium: number;
  protein: number;
  calories: number;
  carbs: number;
  sugar: number;
}

interface MealEntry {
  time: string;
  meal: string;
  items: string;
  recipeIds: number[];
  notes: string;
}

interface DietTable {
  patientName: string;
  condition: string;
  dailyLimits: DailyLimits;
  meals: MealEntry[];
}

interface IntakeEntry {
  meal: string;
  recipe: string;
  time: string;
}

interface IntakeLog {
  date: string;
  entries: IntakeEntry[];
}

interface SafetyStyle {
  bg: string;
  text: string;
  border: string;
}

type SafetyTag = "safe" | "moderate" | "caution";
type SortOption = "name" | "potassium" | "calories";
type PageId = "home" | "grocery" | "cuisine" | "dietplan" | "intake" | "admin";
type RoleType = "patient" | "admin";

interface NavItem {
  id: PageId;
  label: string;
  icon: string;
}

// ─── DUMMY DATA ───────────────────────────────────────────────────────────────

const GROCERY_DB: GroceryItem[] = [
  { id: 1, name: "White Rice (Ponni)", category: "Grains", calories: 130, protein: 2.7, carbs: 28, sugar: 0.1, fiber: 0.4, fat: 0.3, potassium: 35, phosphorus: 43, sodium: 1, calcium: 10, iron: 0.2, vitC: 0, vitB6: 0.05, magnesium: 12, water: 68, safetyTag: "moderate", note: "Limit portion to 1 cup cooked per meal for dialysis patients" },
  { id: 2, name: "Toor Dal (Pigeon Pea)", category: "Lentils", calories: 343, protein: 22, carbs: 63, sugar: 5, fiber: 15, fat: 1.5, potassium: 1392, phosphorus: 367, sodium: 17, calcium: 73, iron: 5, vitC: 0, vitB6: 0.28, magnesium: 183, water: 10, safetyTag: "caution", note: "High potassium & phosphorus — use sparingly, soak and discard water before cooking" },
  { id: 3, name: "Urad Dal (Black Gram)", category: "Lentils", calories: 341, protein: 25, carbs: 59, sugar: 1, fiber: 18, fat: 1.6, potassium: 983, phosphorus: 379, sodium: 38, calcium: 138, iron: 7.6, vitC: 0, vitB6: 0.28, magnesium: 267, water: 11, safetyTag: "caution", note: "High in phosphorus — moderate intake; key ingredient in idli/dosa batter" },
  { id: 4, name: "Semolina (Rava/Sooji)", category: "Grains", calories: 360, protein: 12.7, carbs: 73, sugar: 0.6, fiber: 3.9, fat: 1.1, potassium: 186, phosphorus: 136, sodium: 1, calcium: 17, iron: 1.2, vitC: 0, vitB6: 0.1, magnesium: 47, water: 12, safetyTag: "safe", note: "Good option for upma — low potassium and phosphorus" },
  { id: 5, name: "Idli Rice", category: "Grains", calories: 346, protein: 6.8, carbs: 79, sugar: 0.1, fiber: 1.3, fat: 0.6, potassium: 76, phosphorus: 95, sodium: 5, calcium: 9, iron: 0.8, vitC: 0, vitB6: 0.04, magnesium: 23, water: 13, safetyTag: "safe", note: "Parboiled rice variety — lower glycemic index than white rice" },
  { id: 6, name: "Drumstick (Moringa)", category: "Vegetables", calories: 37, protein: 2.1, carbs: 8.5, sugar: 0, fiber: 3.2, fat: 0.2, potassium: 461, phosphorus: 50, sodium: 42, calcium: 30, iron: 0.4, vitC: 141, vitB6: 0.12, magnesium: 45, water: 88, safetyTag: "caution", note: "High potassium — use small quantities in sambar" },
  { id: 7, name: "Snake Gourd (Pudalangai)", category: "Vegetables", calories: 18, protein: 0.5, carbs: 3.4, sugar: 1.8, fiber: 0.6, fat: 0.3, potassium: 170, phosphorus: 25, sodium: 3, calcium: 26, iron: 0.3, vitC: 10, vitB6: 0.04, magnesium: 14, water: 94, safetyTag: "safe", note: "Low potassium vegetable — excellent for dialysis patients" },
  { id: 8, name: "Bottle Gourd (Sorakkai)", category: "Vegetables", calories: 15, protein: 0.6, carbs: 3.4, sugar: 2, fiber: 0.5, fat: 0.02, potassium: 150, phosphorus: 13, sodium: 2, calcium: 26, iron: 0.2, vitC: 10.1, vitB6: 0.04, magnesium: 11, water: 96, safetyTag: "safe", note: "Very low potassium — ideal for dialysis diet, great for kootu" },
  { id: 9, name: "Ridge Gourd (Peerkangai)", category: "Vegetables", calories: 20, protein: 1.2, carbs: 4.4, sugar: 2.0, fiber: 2.0, fat: 0.2, potassium: 139, phosphorus: 32, sodium: 3, calcium: 18, iron: 0.4, vitC: 12, vitB6: 0.04, magnesium: 14, water: 93, safetyTag: "safe", note: "Dialysis-friendly gourd — safe potassium levels" },
  { id: 10, name: "Ash Gourd (Neer Poosanikai)", category: "Vegetables", calories: 13, protein: 0.4, carbs: 3, sugar: 2.2, fiber: 0.5, fat: 0.02, potassium: 6, phosphorus: 13, sodium: 111, calcium: 19, iron: 0.4, vitC: 13, vitB6: 0.04, magnesium: 10, water: 96, safetyTag: "safe", note: "Very low potassium — excellent choice for dialysis patients" },
  { id: 11, name: "Tomato", category: "Vegetables", calories: 18, protein: 0.9, carbs: 3.9, sugar: 2.6, fiber: 1.2, fat: 0.2, potassium: 237, phosphorus: 24, sodium: 5, calcium: 10, iron: 0.3, vitC: 14, vitB6: 0.08, magnesium: 11, water: 95, safetyTag: "moderate", note: "Moderate potassium — limit to small amounts in cooking" },
  { id: 12, name: "Onion", category: "Vegetables", calories: 40, protein: 1.1, carbs: 9.3, sugar: 4.2, fiber: 1.7, fat: 0.1, potassium: 146, phosphorus: 29, sodium: 4, calcium: 23, iron: 0.2, vitC: 7.4, vitB6: 0.12, magnesium: 10, water: 89, safetyTag: "safe", note: "Low potassium — safe for regular cooking use" },
  { id: 13, name: "Coconut (Fresh, Grated)", category: "Nuts & Seeds", calories: 354, protein: 3.3, carbs: 15.2, sugar: 6.2, fiber: 9, fat: 33.5, potassium: 356, phosphorus: 113, sodium: 20, calcium: 14, iron: 2.4, vitC: 3.3, vitB6: 0.05, magnesium: 32, water: 47, safetyTag: "moderate", note: "Moderate potassium — use 1-2 tbsp for chutney/gravy" },
  { id: 14, name: "Coconut Oil", category: "Oils & Fats", calories: 862, protein: 0, carbs: 0, sugar: 0, fiber: 0, fat: 100, potassium: 0, phosphorus: 0, sodium: 0, calcium: 0, iron: 0, vitC: 0, vitB6: 0, magnesium: 0, water: 0, safetyTag: "safe", note: "Zero potassium/phosphorus — safe cooking oil for dialysis" },
  { id: 15, name: "Mustard Seeds", category: "Spices", calories: 508, protein: 26.1, carbs: 28.1, sugar: 6.8, fiber: 12.2, fat: 36.2, potassium: 738, phosphorus: 828, sodium: 13, calcium: 266, iron: 9.2, vitC: 4.6, vitB6: 0.4, magnesium: 370, water: 5, safetyTag: "safe", note: "Used in tiny amounts for tempering — negligible impact" },
  { id: 16, name: "Curry Leaves", category: "Herbs", calories: 108, protein: 6.1, carbs: 18.7, sugar: 0, fiber: 6.4, fat: 1, potassium: 681, phosphorus: 50, sodium: 34, calcium: 810, iron: 0.9, vitC: 4, vitB6: 0.2, magnesium: 44, water: 63, safetyTag: "safe", note: "Used in small quantities — excellent for flavoring without risk" },
  { id: 17, name: "Tamarind", category: "Spices", calories: 239, protein: 2.8, carbs: 62.5, sugar: 38, fiber: 5.1, fat: 0.6, potassium: 628, phosphorus: 113, sodium: 28, calcium: 74, iron: 2.8, vitC: 3.5, vitB6: 0.07, magnesium: 92, water: 31, safetyTag: "moderate", note: "Use small amounts for rasam/sambar — contributes potassium" },
  { id: 18, name: "Apple", category: "Fruits", calories: 52, protein: 0.3, carbs: 13.8, sugar: 10.4, fiber: 2.4, fat: 0.2, potassium: 107, phosphorus: 11, sodium: 1, calcium: 6, iron: 0.1, vitC: 4.6, vitB6: 0.04, magnesium: 5, water: 86, safetyTag: "safe", note: "Low potassium fruit — good snack choice for dialysis patients" },
  { id: 19, name: "Banana (Nendran)", category: "Fruits", calories: 89, protein: 1.1, carbs: 22.8, sugar: 12.2, fiber: 2.6, fat: 0.3, potassium: 358, phosphorus: 22, sodium: 1, calcium: 5, iron: 0.3, vitC: 8.7, vitB6: 0.37, magnesium: 27, water: 75, safetyTag: "caution", note: "HIGH potassium — AVOID or strictly limit for dialysis patients" },
  { id: 20, name: "Papaya", category: "Fruits", calories: 43, protein: 0.5, carbs: 11, sugar: 7.8, fiber: 1.7, fat: 0.3, potassium: 182, phosphorus: 10, sodium: 8, calcium: 20, iron: 0.3, vitC: 60.9, vitB6: 0.04, magnesium: 21, water: 88, safetyTag: "moderate", note: "Moderate potassium — limit to 1 small cup" },
  { id: 21, name: "Guava", category: "Fruits", calories: 68, protein: 2.6, carbs: 14, sugar: 9, fiber: 5.4, fat: 1, potassium: 417, phosphorus: 40, sodium: 2, calcium: 18, iron: 0.3, vitC: 228, vitB6: 0.11, magnesium: 22, water: 81, safetyTag: "caution", note: "High potassium — avoid for dialysis patients" },
  { id: 22, name: "Curd/Yogurt", category: "Dairy", calories: 61, protein: 3.5, carbs: 4.7, sugar: 4.7, fiber: 0, fat: 3.3, potassium: 155, phosphorus: 95, sodium: 46, calcium: 121, iron: 0.1, vitC: 0.5, vitB6: 0.03, magnesium: 12, water: 88, safetyTag: "moderate", note: "Contains phosphorus — limit to 1/4 cup per meal, avoid phosphorus-fortified brands" },
  { id: 23, name: "Egg (Whole, Boiled)", category: "Protein", calories: 155, protein: 13, carbs: 1.1, sugar: 1.1, fiber: 0, fat: 11, potassium: 126, phosphorus: 172, sodium: 124, calcium: 50, iron: 1.2, vitC: 0, vitB6: 0.12, magnesium: 10, water: 75, safetyTag: "moderate", note: "Good protein source — limit to 1 egg/day; egg whites better (less phosphorus)" },
  { id: 24, name: "Chicken Breast", category: "Protein", calories: 165, protein: 31, carbs: 0, sugar: 0, fiber: 0, fat: 3.6, potassium: 256, phosphorus: 228, sodium: 74, calcium: 15, iron: 1, vitC: 0, vitB6: 0.6, magnesium: 29, water: 65, safetyTag: "moderate", note: "Good protein but high phosphorus — limit 60-80g per serving" },
  { id: 25, name: "Fish (Seer/Vanjaram)", category: "Protein", calories: 109, protein: 22, carbs: 0, sugar: 0, fiber: 0, fat: 2, potassium: 333, phosphorus: 220, sodium: 50, calcium: 15, iron: 0.6, vitC: 1, vitB6: 0.4, magnesium: 30, water: 75, safetyTag: "moderate", note: "Moderate potassium — limit to 60g cooked per serving" },
  { id: 26, name: "Garlic", category: "Spices", calories: 149, protein: 6.4, carbs: 33, sugar: 1, fiber: 2.1, fat: 0.5, potassium: 401, phosphorus: 153, sodium: 17, calcium: 181, iron: 1.7, vitC: 31, vitB6: 1.24, magnesium: 25, water: 59, safetyTag: "safe", note: "Used in small amounts — adds flavor without significant mineral load" },
  { id: 27, name: "Ginger", category: "Spices", calories: 80, protein: 1.8, carbs: 17.8, sugar: 1.7, fiber: 2, fat: 0.8, potassium: 415, phosphorus: 34, sodium: 13, calcium: 16, iron: 0.6, vitC: 5, vitB6: 0.16, magnesium: 43, water: 79, safetyTag: "safe", note: "Small quantities used — no concern for dialysis patients" },
  { id: 28, name: "Turmeric Powder", category: "Spices", calories: 354, protein: 7.8, carbs: 65, sugar: 3.2, fiber: 21, fat: 10, potassium: 2525, phosphorus: 268, sodium: 38, calcium: 183, iron: 41.4, vitC: 25.9, vitB6: 1.8, magnesium: 193, water: 11, safetyTag: "safe", note: "Used in tiny amounts (1/4 tsp) — negligible mineral contribution, anti-inflammatory" },
  { id: 29, name: "Jaggery (Vellam)", category: "Sweeteners", calories: 383, protein: 0.4, carbs: 97, sugar: 84, fiber: 0, fat: 0.1, potassium: 1056, phosphorus: 39, sodium: 30, calcium: 80, iron: 11, vitC: 0, vitB6: 0, magnesium: 70, water: 2, safetyTag: "caution", note: "Very high potassium & sugar — AVOID for dialysis+diabetes patients" },
  { id: 30, name: "Green Chilli", category: "Spices", calories: 40, protein: 1.9, carbs: 8.8, sugar: 5.3, fiber: 1.5, fat: 0.4, potassium: 322, phosphorus: 46, sodium: 9, calcium: 14, iron: 1.0, vitC: 242, vitB6: 0.51, magnesium: 23, water: 88, safetyTag: "safe", note: "Small amounts used — adds heat without significant minerals" },
  { id: 31, name: "Sesame Oil (Gingelly)", category: "Oils & Fats", calories: 884, protein: 0, carbs: 0, sugar: 0, fiber: 0, fat: 100, potassium: 0, phosphorus: 0, sodium: 0, calcium: 0, iron: 0, vitC: 0, vitB6: 0, magnesium: 0, water: 0, safetyTag: "safe", note: "Zero minerals — traditional South Indian oil, safe for dialysis" },
  { id: 32, name: "Buttermilk (Diluted)", category: "Dairy", calories: 19, protein: 1.6, carbs: 2.5, sugar: 2.5, fiber: 0, fat: 0.4, potassium: 80, phosphorus: 48, sodium: 52, calcium: 58, iron: 0, vitC: 0, vitB6: 0.02, magnesium: 6, water: 94, safetyTag: "safe", note: "Diluted curd — lower potassium/phosphorus than curd, good for hydration control" },
  { id: 33, name: "Cabbage", category: "Vegetables", calories: 25, protein: 1.3, carbs: 5.8, sugar: 3.2, fiber: 2.5, fat: 0.1, potassium: 170, phosphorus: 26, sodium: 18, calcium: 40, iron: 0.5, vitC: 36.6, vitB6: 0.12, magnesium: 12, water: 92, safetyTag: "safe", note: "Low potassium vegetable — great for poriyal/stir fry" },
  { id: 34, name: "Carrot", category: "Vegetables", calories: 41, protein: 0.9, carbs: 10, sugar: 4.7, fiber: 2.8, fat: 0.2, potassium: 320, phosphorus: 35, sodium: 69, calcium: 33, iron: 0.3, vitC: 5.9, vitB6: 0.14, magnesium: 12, water: 88, safetyTag: "moderate", note: "Moderate potassium — ok in small amounts, leach before cooking" },
  { id: 35, name: "Potato", category: "Vegetables", calories: 77, protein: 2, carbs: 17, sugar: 0.8, fiber: 2.2, fat: 0.1, potassium: 421, phosphorus: 57, sodium: 6, calcium: 12, iron: 0.8, vitC: 20, vitB6: 0.3, magnesium: 23, water: 79, safetyTag: "caution", note: "High potassium — soak sliced potato in water 2+ hours, discard water, then cook" },
  { id: 36, name: "Spinach (Keerai)", category: "Vegetables", calories: 23, protein: 2.9, carbs: 3.6, sugar: 0.4, fiber: 2.2, fat: 0.4, potassium: 558, phosphorus: 49, sodium: 79, calcium: 99, iron: 2.7, vitC: 28, vitB6: 0.20, magnesium: 79, water: 91, safetyTag: "caution", note: "Very high potassium — AVOID or use in very small amounts" },
  { id: 37, name: "Sambar Powder", category: "Spices", calories: 325, protein: 13, carbs: 55, sugar: 4, fiber: 15, fat: 8, potassium: 580, phosphorus: 200, sodium: 950, calcium: 150, iron: 8, vitC: 2, vitB6: 0.3, magnesium: 80, water: 8, safetyTag: "moderate", note: "Use 1-2 tsp — high sodium in commercial brands, consider homemade" },
  { id: 38, name: "Rasam Powder", category: "Spices", calories: 310, protein: 12, carbs: 50, sugar: 3, fiber: 14, fat: 7, potassium: 520, phosphorus: 180, sodium: 820, calcium: 130, iron: 7, vitC: 3, vitB6: 0.25, magnesium: 70, water: 9, safetyTag: "moderate", note: "Use 1-2 tsp only — watch sodium content" },
  { id: 39, name: "Salt (Table)", category: "Spices", calories: 0, protein: 0, carbs: 0, sugar: 0, fiber: 0, fat: 0, potassium: 8, phosphorus: 0, sodium: 38758, calcium: 24, iron: 0.3, vitC: 0, vitB6: 0, magnesium: 1, water: 0, safetyTag: "caution", note: "STRICTLY LIMIT — max 1/4 tsp per meal for dialysis patients" },
  { id: 40, name: "Peanuts", category: "Nuts & Seeds", calories: 567, protein: 26, carbs: 16, sugar: 4, fiber: 8.5, fat: 49, potassium: 705, phosphorus: 376, sodium: 18, calcium: 92, iron: 4.6, vitC: 0, vitB6: 0.35, magnesium: 168, water: 7, safetyTag: "caution", note: "Very high phosphorus & potassium — AVOID for dialysis patients" },
];

const SAMPLE_RECIPES: Recipe[] = [
  {
    id: 1, name: "Plain Idli (2 pieces)", servings: 1, isDefault: true,
    ingredients: [
      { groceryId: 5, grams: 60, name: "Idli Rice" },
      { groceryId: 3, grams: 20, name: "Urad Dal (Black Gram)" },
      { groceryId: 39, grams: 1, name: "Salt (Table)" },
    ]
  },
  {
    id: 2, name: "Sambar (1 Bowl)", servings: 1, isDefault: true,
    ingredients: [
      { groceryId: 2, grams: 30, name: "Toor Dal (Pigeon Pea)" },
      { groceryId: 11, grams: 30, name: "Tomato" },
      { groceryId: 12, grams: 20, name: "Onion" },
      { groceryId: 6, grams: 25, name: "Drumstick (Moringa)" },
      { groceryId: 17, grams: 5, name: "Tamarind" },
      { groceryId: 37, grams: 5, name: "Sambar Powder" },
      { groceryId: 28, grams: 1, name: "Turmeric Powder" },
      { groceryId: 15, grams: 1, name: "Mustard Seeds" },
      { groceryId: 16, grams: 1, name: "Curry Leaves" },
      { groceryId: 14, grams: 5, name: "Coconut Oil" },
      { groceryId: 39, grams: 1.5, name: "Salt (Table)" },
    ]
  },
  {
    id: 3, name: "Rasam (1 Bowl)", servings: 1, isDefault: true,
    ingredients: [
      { groceryId: 2, grams: 15, name: "Toor Dal (Pigeon Pea)" },
      { groceryId: 11, grams: 25, name: "Tomato" },
      { groceryId: 17, grams: 5, name: "Tamarind" },
      { groceryId: 38, grams: 5, name: "Rasam Powder" },
      { groceryId: 28, grams: 0.5, name: "Turmeric Powder" },
      { groceryId: 15, grams: 0.5, name: "Mustard Seeds" },
      { groceryId: 16, grams: 0.5, name: "Curry Leaves" },
      { groceryId: 26, grams: 2, name: "Garlic" },
      { groceryId: 39, grams: 1, name: "Salt (Table)" },
    ]
  },
  {
    id: 4, name: "Sorakkai Kootu (1 Bowl)", servings: 1, isDefault: true,
    ingredients: [
      { groceryId: 8, grams: 100, name: "Bottle Gourd (Sorakkai)" },
      { groceryId: 2, grams: 20, name: "Toor Dal (Pigeon Pea)" },
      { groceryId: 13, grams: 10, name: "Coconut (Fresh, Grated)" },
      { groceryId: 28, grams: 0.5, name: "Turmeric Powder" },
      { groceryId: 30, grams: 3, name: "Green Chilli" },
      { groceryId: 14, grams: 3, name: "Coconut Oil" },
      { groceryId: 39, grams: 1, name: "Salt (Table)" },
    ]
  },
];

const SAMPLE_DIET_TABLE: DietTable = {
  patientName: "Lakshmi Devi",
  condition: "CKD Stage 4 + Type 2 Diabetes",
  dailyLimits: { potassium: 2000, phosphorus: 800, sodium: 1500, protein: 50, calories: 1800, carbs: 200, sugar: 30 },
  meals: [
    { time: "7:00 AM", meal: "Breakfast", items: "2 Idli + Coconut Chutney (1 tbsp coconut)", recipeIds: [1], notes: "Avoid sambar at breakfast to reduce potassium load early" },
    { time: "10:00 AM", meal: "Mid-Morning", items: "1 Small Apple (100g)", recipeIds: [], notes: "Low-potassium fruit — avoid banana, orange, mango" },
    { time: "12:30 PM", meal: "Lunch", items: "1 cup Rice + Sorakkai Kootu + Rasam (1 small bowl)", recipeIds: [4, 3], notes: "Gourd-based kootu preferred; limit rice to 1 cup cooked" },
    { time: "3:30 PM", meal: "Evening Snack", items: "2 Cream Cracker Biscuits + Tea (no milk/low milk)", recipeIds: [], notes: "Avoid packaged snacks high in sodium" },
    { time: "7:00 PM", meal: "Dinner", items: "1 cup Rice + Sambar (1 small bowl) + Cabbage Poriyal", recipeIds: [2], notes: "Light dinner; sambar with leached vegetables" },
    { time: "9:00 PM", meal: "Bedtime", items: "1/4 cup Diluted Buttermilk", recipeIds: [], notes: "Control fluid intake — total fluid per day as advised" },
  ]
};

const INTAKE_LOG: IntakeLog[] = [
  { date: "2026-02-08", entries: [
    { meal: "Breakfast", recipe: "Plain Idli (2 pieces)", time: "7:15 AM" },
    { meal: "Mid-Morning", recipe: "Apple (100g)", time: "10:00 AM" },
    { meal: "Lunch", recipe: "Sorakkai Kootu (1 Bowl)", time: "12:45 PM" },
    { meal: "Lunch", recipe: "Plain Rice (1 cup)", time: "12:45 PM" },
    { meal: "Dinner", recipe: "Sambar (1 Bowl)", time: "7:30 PM" },
    { meal: "Dinner", recipe: "Plain Rice (1 cup)", time: "7:30 PM" },
  ]},
];

// ─── UTILITY FUNCTIONS ──────────────────────────────────────────────────────

const NUTRITION_KEYS: (keyof NutritionTotals)[] = [
  "calories", "protein", "carbs", "sugar", "fiber", "fat",
  "potassium", "phosphorus", "sodium", "calcium", "iron", "vitC", "vitB6", "magnesium"
];

function calcRecipeNutrition(recipe: { ingredients: RecipeIngredient[] }): NutritionTotals {
  const totals: NutritionTotals = { calories: 0, protein: 0, carbs: 0, sugar: 0, fiber: 0, fat: 0, potassium: 0, phosphorus: 0, sodium: 0, calcium: 0, iron: 0, vitC: 0, vitB6: 0, magnesium: 0 };
  recipe.ingredients.forEach((ing) => {
    const item = GROCERY_DB.find((g) => g.id === ing.groceryId);
    if (item) {
      const factor = ing.grams / 100;
      NUTRITION_KEYS.forEach((k) => {
        totals[k] += (item[k] || 0) * factor;
      });
    }
  });
  NUTRITION_KEYS.forEach((k) => {
    totals[k] = Math.round(totals[k] * 10) / 10;
  });
  return totals;
}

function getSafetyColor(tag: SafetyTag): SafetyStyle {
  if (tag === "safe") return { bg: "#e8f5e9", text: "#2e7d32", border: "#a5d6a7" };
  if (tag === "moderate") return { bg: "#fff8e1", text: "#f57f17", border: "#ffe082" };
  return { bg: "#fce4ec", text: "#c62828", border: "#ef9a9a" };
}

function getSafetyLabel(tag: SafetyTag): string {
  if (tag === "safe") return "✓ Dialysis Safe";
  if (tag === "moderate") return "⚠ Use Moderately";
  return "⛔ Caution/Avoid";
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App(): React.JSX.Element {
  const [page, setPage] = useState<PageId>("home");
  const [role, setRole] = useState<RoleType>("patient");
  const [groceries, setGroceries] = useState<GroceryItem[]>(GROCERY_DB);
  const [recipes, setRecipes] = useState<Recipe[]>(SAMPLE_RECIPES);
  const [mobileMenu, setMobileMenu] = useState<boolean>(false);

  const NAV: NavItem[] = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "grocery", label: "Grocery Database", icon: "🥬" },
    { id: "cuisine", label: "Cuisine Profiles", icon: "🍲" },
    { id: "dietplan", label: "Diet Plan", icon: "📋" },
    { id: "intake", label: "Intake Summary", icon: "📊" },
  ];
  if (role === "admin") NAV.push({ id: "admin", label: "Admin Panel", icon: "⚙️" });

  return (
    <div style={{ fontFamily: "'Libre Franklin', 'Noto Sans Tamil', sans-serif", background: "#faf7f2", minHeight: "100vh", color: "#2d2a26" }}>
      <link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;600;700;800&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <header style={{ background: "linear-gradient(135deg, #1a3c34 0%, #2d5a4e 60%, #3d7a6a 100%)", color: "#fff", padding: "0", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 20px rgba(0,0,0,0.15)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 68 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg, #e8c170, #d4a84b)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: "#1a3c34", letterSpacing: -1 }}>D+</div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 0.3, fontFamily: "Playfair Display" }}>DiaRenal Diet</div>
              <div style={{ fontSize: 10, opacity: 0.7, letterSpacing: 1.5, textTransform: "uppercase" }}>by Dr. Ilangovan</div>
            </div>
          </div>

          <nav style={{ display: "flex", gap: 4, alignItems: "center" }} className="desktop-nav">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => { setPage(n.id); setMobileMenu(false); }}
                style={{ background: page === n.id ? "rgba(255,255,255,0.15)" : "transparent", border: "none", color: "#fff", padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: page === n.id ? 600 : 400, transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 14 }}>{n.icon}</span>{n.label}
              </button>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 20, padding: 3, display: "flex" }}>
              <button onClick={() => setRole("patient")} style={{ background: role === "patient" ? "#e8c170" : "transparent", color: role === "patient" ? "#1a3c34" : "#fff", border: "none", padding: "5px 14px", borderRadius: 18, cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.2s" }}>Patient</button>
              <button onClick={() => setRole("admin")} style={{ background: role === "admin" ? "#e8c170" : "transparent", color: role === "admin" ? "#1a3c34" : "#fff", border: "none", padding: "5px 14px", borderRadius: 18, cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.2s" }}>Dr. Admin</button>
            </div>
            <button onClick={() => setMobileMenu(!mobileMenu)} style={{ display: "none", background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer", padding: 4 }} className="mobile-menu-btn">☰</button>
          </div>
        </div>
        {mobileMenu && (
          <div style={{ background: "#1a3c34", padding: "8px 24px 16px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            {NAV.map((n) => (
              <button key={n.id} onClick={() => { setPage(n.id); setMobileMenu(false); }}
                style={{ display: "block", width: "100%", textAlign: "left", background: page === n.id ? "rgba(255,255,255,0.12)" : "transparent", border: "none", color: "#fff", padding: "10px 12px", borderRadius: 8, cursor: "pointer", fontSize: 14, marginBottom: 2 }}>
                {n.icon} {n.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 24px 60px" }}>
        {page === "home" && <HomePage />}
        {page === "grocery" && <GroceryPage groceries={groceries} />}
        {page === "cuisine" && <CuisinePage groceries={groceries} recipes={recipes} setRecipes={setRecipes} />}
        {page === "dietplan" && <DietPlanPage recipes={recipes} />}
        {page === "intake" && <IntakePage />}
        {page === "admin" && role === "admin" && <AdminPage groceries={groceries} setGroceries={setGroceries} />}
      </main>

      <footer style={{ background: "#1a3c34", color: "rgba(255,255,255,0.6)", textAlign: "center", padding: "20px 24px", fontSize: 12 }}>
        <div>DiaRenal Diet Advisor — A Prototype by Dr. Ilangovan, Senior Neurologist</div>
        <div style={{ marginTop: 4, fontSize: 11, opacity: 0.6 }}>This tool is for educational purposes. Always consult your nephrologist and dietitian for personalized advice.</div>
      </footer>

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: HOME
// ═══════════════════════════════════════════════════════════════════════════════

function HomePage(): React.JSX.Element {
  return (
    <div>
      <div style={{ background: "linear-gradient(135deg, #2d5a4e 0%, #3d7a6a 40%, #5a9e8f 100%)", borderRadius: 20, padding: "48px 40px", color: "#fff", marginBottom: 32, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(232,193,112,0.15)" }} />
        <div style={{ position: "absolute", bottom: -30, right: 100, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 700 }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 3, opacity: 0.7, marginBottom: 12 }}>Welcome to</div>
          <h1 style={{ fontFamily: "Playfair Display", fontSize: 38, fontWeight: 800, margin: 0, lineHeight: 1.2 }}>DiaRenal Diet Advisor</h1>
          <p style={{ fontSize: 17, opacity: 0.9, marginTop: 16, lineHeight: 1.7, fontWeight: 300 }}>
            A specialized dietary guidance platform designed for <strong style={{ fontWeight: 600 }}>dialysis and diabetes patients</strong>. Understand what you eat, control what matters, and live healthier — one meal at a time.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #eee" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #1a3c34, #3d7a6a)", display: "flex", alignItems: "center", justifyContent: "center", color: "#e8c170", fontSize: 24, fontWeight: 800, fontFamily: "Playfair Display" }}>I</div>
            <div>
              <div style={{ fontFamily: "Playfair Display", fontSize: 18, fontWeight: 700 }}>Dr. Ilangovan's Note</div>
              <div style={{ fontSize: 12, color: "#888" }}>Senior Neurologist & Health Advocate</div>
            </div>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.8, color: "#444", margin: 0 }}>
            "Dear patients, managing kidney health alongside diabetes is challenging, but not impossible. The food you eat directly impacts your potassium, phosphorus, sodium levels and blood sugar. This platform is my effort to empower you with knowledge — to help you make informed dietary choices that keep your body in balance. Every meal is an opportunity to take control of your health."
          </p>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #eee" }}>
          <h3 style={{ fontFamily: "Playfair Display", fontSize: 18, fontWeight: 700, margin: "0 0 16px" }}>🎯 Our Vision</h3>
          <div style={{ fontSize: 14, lineHeight: 1.8, color: "#444" }}>
            <p style={{ margin: "0 0 12px" }}><strong>Aim:</strong> To bridge the knowledge gap between what dialysis patients eat and what their body needs — using familiar South Indian foods and recipes.</p>
            <p style={{ margin: "0 0 12px" }}><strong>Vision:</strong> Every dialysis patient in South India should have access to personalized, culturally relevant dietary guidance that improves their quality of life.</p>
            <p style={{ margin: 0 }}><strong>Mission:</strong> Provide a simple, doctor-validated tool that translates complex nutritional science into actionable daily meal decisions.</p>
          </div>
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #eee", marginBottom: 32 }}>
        <h3 style={{ fontFamily: "Playfair Display", fontSize: 20, fontWeight: 700, margin: "0 0 20px" }}>💡 Essential Tips for Dialysis + Diabetes Patients</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {([
            { icon: "🧂", title: "Limit Sodium", desc: "Keep below 1,500mg/day. Avoid pickles (achar), pappad, and packaged foods. Use herbs and lemon for flavor." },
            { icon: "🍌", title: "Watch Potassium", desc: "Stay under 2,000mg/day. Avoid banana, coconut water, potato (unless leached), and spinach. Choose gourds instead." },
            { icon: "🦴", title: "Control Phosphorus", desc: "Keep below 800mg/day. Limit dairy, nuts, colas, and processed foods. Choose egg whites over whole eggs." },
            { icon: "💧", title: "Manage Fluids", desc: "Follow your nephrologist's fluid restriction. Count all liquids including rasam, sambar water, buttermilk, and tea." },
            { icon: "🍚", title: "Smart Carbs", desc: "Choose low-GI options. Parboiled rice over white rice. Avoid jaggery, honey, and fruit juices. Eat whole fruits in moderation." },
            { icon: "🥩", title: "Right Protein", desc: "50-60g/day high-quality protein. Small portions of fish, chicken, or egg whites. Avoid excess dal portions." },
          ] as const).map((tip, i) => (
            <div key={i} style={{ background: "#faf7f2", borderRadius: 12, padding: "18px 20px", border: "1px solid #eee" }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{tip.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{tip.title}</div>
              <div style={{ fontSize: 13, color: "#555", lineHeight: 1.6 }}>{tip.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, #f8f1e4 0%, #faf7f2 100%)", borderRadius: 16, padding: 32, border: "1px solid #e8dcc8", marginBottom: 32 }}>
        <h3 style={{ fontFamily: "Playfair Display", fontSize: 20, fontWeight: 700, margin: "0 0 20px" }}>📖 How to Use This Platform</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {([
            { step: "1", title: "Search Groceries", desc: "Look up any ingredient to see its nutritional profile and safety rating for dialysis." },
            { step: "2", title: "Create Cuisine Profiles", desc: "Build your everyday dishes (sambar, kootu, rasam) with exact gram measurements." },
            { step: "3", title: "Review Nutrition", desc: "See total potassium, phosphorus, sodium and more — per serving of your dish." },
            { step: "4", title: "Follow Diet Plan", desc: "View your doctor-recommended daily meal plan with timing and portions." },
          ] as const).map((s, i) => (
            <div key={i} style={{ textAlign: "center", padding: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#1a3c34", color: "#e8c170", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, marginBottom: 12 }}>{s.step}</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{s.title}</div>
              <div style={{ fontSize: 13, color: "#555", lineHeight: 1.5 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #eee" }}>
        <h3 style={{ fontFamily: "Playfair Display", fontSize: 20, fontWeight: 700, margin: "0 0 20px" }}>🚀 Future Expansion Plans</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {([
            { icon: "🧑‍⚕️", title: "Patient-Doctor Portal", desc: "Direct messaging between patients and Dr. Ilangovan for diet queries and adjustments." },
            { icon: "📱", title: "Mobile App", desc: "Android and iOS apps with barcode scanning of packaged foods for instant nutrition info." },
            { icon: "🗓️", title: "Weekly Meal Planner", desc: "Auto-generated weekly meal plans within your prescribed dietary limits." },
            { icon: "📈", title: "Lab Integration", desc: "Sync with lab reports to auto-adjust diet recommendations based on blood work results." },
            { icon: "🌐", title: "Multi-Language", desc: "Full Tamil, Telugu, Kannada, and Malayalam language support for wider accessibility." },
            { icon: "🤖", title: "AI Diet Assistant", desc: "AI-powered chatbot that answers food queries — 'Can I eat this?' — in real-time." },
          ] as const).map((plan, i) => (
            <div key={i} style={{ background: "#f8f9fa", borderRadius: 12, padding: "16px 18px", border: "1px solid #e8e8e8" }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{plan.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{plan.title}</div>
              <div style={{ fontSize: 12, color: "#666", lineHeight: 1.5 }}>{plan.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: GROCERY DATABASE
// ═══════════════════════════════════════════════════════════════════════════════

interface GroceryPageProps {
  groceries: GroceryItem[];
}

function GroceryPage({ groceries }: GroceryPageProps): React.JSX.Element {
  const [search, setSearch] = useState<string>("");
  const [catFilter, setCatFilter] = useState<string>("All");
  const [safetyFilter, setSafetyFilter] = useState<string>("All");
  const [selected, setSelected] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("name");

  const categories: string[] = ["All", ...Array.from(new Set(groceries.map((g) => g.category)))];

  const filtered = useMemo<GroceryItem[]>(() => {
    let result = groceries.filter((g) => {
      const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === "All" || g.category === catFilter;
      const matchSafety = safetyFilter === "All" || g.safetyTag === safetyFilter;
      return matchSearch && matchCat && matchSafety;
    });
    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "potassium") return a.potassium - b.potassium;
      if (sortBy === "calories") return a.calories - b.calories;
      return 0;
    });
    return result;
  }, [groceries, search, catFilter, safetyFilter, sortBy]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: "Playfair Display", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>🥬 Grocery Nutrition Database</h2>
        <p style={{ color: "#666", fontSize: 14, margin: 0 }}>Search any ingredient to see its nutritional profile per 100g — with dialysis safety ratings</p>
      </div>

      <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20, border: "1px solid #eee" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <div style={{ flex: "1 1 280px", position: "relative" }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 18, opacity: 0.4 }}>🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search groceries... (e.g., Sorakkai, Idli Rice, Toor Dal)"
              style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 14, outline: "none", boxSizing: "border-box", transition: "border 0.2s" }}
              onFocus={(e) => (e.target as HTMLInputElement).style.borderColor = "#3d7a6a"} onBlur={(e) => (e.target as HTMLInputElement).style.borderColor = "#e0dbd4"} />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 13, background: "#fff", cursor: "pointer" }}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={safetyFilter} onChange={(e) => setSafetyFilter(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 13, background: "#fff", cursor: "pointer" }}>
            <option value="All">All Safety Levels</option>
            <option value="safe">✓ Dialysis Safe</option>
            <option value="moderate">⚠ Moderate</option>
            <option value="caution">⛔ Caution</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} style={{ padding: "10px 14px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 13, background: "#fff", cursor: "pointer" }}>
            <option value="name">Sort: Name</option>
            <option value="potassium">Sort: Potassium ↑</option>
            <option value="calories">Sort: Calories ↑</option>
          </select>
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: "#888" }}>Showing {filtered.length} of {groceries.length} items — All values per 100g</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {filtered.map((item) => {
          const sc = getSafetyColor(item.safetyTag);
          return (
            <div key={item.id} onClick={() => setSelected(selected === item.id ? null : item.id)}
              style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", border: `2px solid ${selected === item.id ? "#3d7a6a" : "#eee"}`, cursor: "pointer", transition: "all 0.2s", boxShadow: selected === item.id ? "0 4px 20px rgba(61,122,106,0.15)" : "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{item.category}</div>
                </div>
                <span style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}`, borderRadius: 20, padding: "3px 10px", fontSize: 10, fontWeight: 600, whiteSpace: "nowrap" }}>{getSafetyLabel(item.safetyTag)}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 10 }}>
                {([
                  { label: "K", value: item.potassium, unit: "mg", warn: item.potassium > 300 },
                  { label: "P", value: item.phosphorus, unit: "mg", warn: item.phosphorus > 200 },
                  { label: "Na", value: item.sodium, unit: "mg", warn: item.sodium > 200 },
                  { label: "Cal", value: item.calories, unit: "kcal", warn: false },
                ] as const).map((m, i) => (
                  <div key={i} style={{ textAlign: "center", background: m.warn ? "#fff5f5" : "#f8f9fa", borderRadius: 8, padding: "6px 4px" }}>
                    <div style={{ fontSize: 10, color: "#888", fontWeight: 600 }}>{m.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: m.warn ? "#c62828" : "#2d2a26" }}>{m.value}</div>
                    <div style={{ fontSize: 9, color: "#aaa" }}>{m.unit}</div>
                  </div>
                ))}
              </div>

              {selected === item.id && (
                <div style={{ borderTop: "1px solid #eee", paddingTop: 12, marginTop: 4 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#1a3c34", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Full Nutrition per 100g</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, fontSize: 12 }}>
                    {([
                      { l: "Protein", v: `${item.protein}g` }, { l: "Carbs", v: `${item.carbs}g` }, { l: "Sugar", v: `${item.sugar}g` },
                      { l: "Fiber", v: `${item.fiber}g` }, { l: "Fat", v: `${item.fat}g` }, { l: "Calcium", v: `${item.calcium}mg` },
                      { l: "Iron", v: `${item.iron}mg` }, { l: "Vit C", v: `${item.vitC}mg` }, { l: "Vit B6", v: `${item.vitB6}mg` },
                      { l: "Magnesium", v: `${item.magnesium}mg` }, { l: "Water", v: `${item.water}%` },
                    ] as const).map((n, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 8px", background: "#faf7f2", borderRadius: 6 }}>
                        <span style={{ color: "#888" }}>{n.l}</span>
                        <span style={{ fontWeight: 600 }}>{n.v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 10, background: sc.bg, borderRadius: 8, padding: "10px 14px", fontSize: 12, color: sc.text, border: `1px solid ${sc.border}`, lineHeight: 1.5 }}>
                    <strong>Dr's Note:</strong> {item.note}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: 60, color: "#888" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>No items found</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Try a different search term or adjust filters</div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: CUISINE PROFILES
// ═══════════════════════════════════════════════════════════════════════════════

interface CuisinePageProps {
  groceries: GroceryItem[];
  recipes: Recipe[];
  setRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
}

function CuisinePage({ groceries, recipes, setRecipes }: CuisinePageProps): React.JSX.Element {
  const [selectedRecipe, setSelectedRecipe] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>("");
  const [newIngredients, setNewIngredients] = useState<RecipeIngredient[]>([]);
  const [searchIng, setSearchIng] = useState<string>("");

  const addIngredient = (grocery: GroceryItem): void => {
    if (!newIngredients.find((i) => i.groceryId === grocery.id)) {
      setNewIngredients([...newIngredients, { groceryId: grocery.id, name: grocery.name, grams: 50 }]);
    }
    setSearchIng("");
  };

  const updateGrams = (idx: number, grams: string): void => {
    const updated = [...newIngredients];
    updated[idx].grams = Math.max(0, Number(grams));
    setNewIngredients(updated);
  };

  const removeIngredient = (idx: number): void => {
    setNewIngredients(newIngredients.filter((_, i) => i !== idx));
  };

  const saveRecipe = (): void => {
    if (!newName.trim() || newIngredients.length === 0) return;
    const newRecipe: Recipe = { id: Date.now(), name: newName.trim(), servings: 1, isDefault: false, ingredients: newIngredients };
    setRecipes([...recipes, newRecipe]);
    setNewName("");
    setNewIngredients([]);
    setShowCreate(false);
    setSelectedRecipe(newRecipe.id);
  };

  const filteredGroceries: GroceryItem[] = searchIng.length > 1
    ? groceries.filter((g) => g.name.toLowerCase().includes(searchIng.toLowerCase())).slice(0, 8)
    : [];

  const activeRecipe = recipes.find((r) => r.id === selectedRecipe);
  const nutrition = activeRecipe ? calcRecipeNutrition(activeRecipe) : null;
  const previewNutrition = newIngredients.length > 0 ? calcRecipeNutrition({ ingredients: newIngredients }) : null;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "Playfair Display", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>🍲 Cuisine Profiles</h2>
          <p style={{ color: "#666", fontSize: 14, margin: 0 }}>Create your everyday dishes and see their complete nutritional breakdown per serving</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} style={{ background: "#1a3c34", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
          {showCreate ? "✕ Cancel" : "+ Create New Dish"}
        </button>
      </div>

      {showCreate && (
        <div style={{ background: "#fff", borderRadius: 16, padding: 28, border: "2px solid #3d7a6a", marginBottom: 24, boxShadow: "0 4px 20px rgba(61,122,106,0.1)" }}>
          <h3 style={{ margin: "0 0 16px", fontFamily: "Playfair Display", fontSize: 18, color: "#1a3c34" }}>Create New Dish Profile</h3>

          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Dish name (e.g., Vegetable Sambar, Fish Curry...)"
            style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 15, marginBottom: 16, boxSizing: "border-box", outline: "none" }}
            onFocus={(e) => (e.target as HTMLInputElement).style.borderColor = "#3d7a6a"} onBlur={(e) => (e.target as HTMLInputElement).style.borderColor = "#e0dbd4"} />

          <div style={{ position: "relative", marginBottom: 16 }}>
            <input value={searchIng} onChange={(e) => setSearchIng(e.target.value)} placeholder="Search ingredients to add... (e.g., Toor Dal, Tomato)"
              style={{ width: "100%", padding: "10px 16px", borderRadius: 10, border: "2px solid #e0dbd4", fontSize: 13, boxSizing: "border-box", outline: "none" }}
              onFocus={(e) => (e.target as HTMLInputElement).style.borderColor = "#3d7a6a"} onBlur={() => setTimeout(() => setSearchIng(""), 200)} />
            {filteredGroceries.length > 0 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #ddd", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.1)", zIndex: 10, maxHeight: 200, overflowY: "auto" }}>
                {filteredGroceries.map((g) => {
                  const sc = getSafetyColor(g.safetyTag);
                  return (
                    <div key={g.id} onClick={() => addIngredient(g)}
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#f8f9fa")} onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}>
                      <span>{g.name}</span>
                      <span style={{ background: sc.bg, color: sc.text, padding: "2px 8px", borderRadius: 10, fontSize: 10 }}>{g.safetyTag}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {newIngredients.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#888", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Ingredients ({newIngredients.length})</div>
              {newIngredients.map((ing, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, background: "#faf7f2", borderRadius: 10, padding: "8px 14px" }}>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{ing.name}</span>
                  <input type="number" value={ing.grams} onChange={(e) => updateGrams(idx, e.target.value)}
                    style={{ width: 70, padding: "6px 10px", borderRadius: 8, border: "1px solid #ddd", fontSize: 13, textAlign: "center" }} />
                  <span style={{ fontSize: 12, color: "#888" }}>g</span>
                  <button onClick={() => removeIngredient(idx)} style={{ background: "#fce4ec", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#c62828", fontSize: 13, fontWeight: 700 }}>✕</button>
                </div>
              ))}
            </div>
          )}

          {previewNutrition && (
            <div style={{ background: "#e8f5e9", borderRadius: 12, padding: 16, marginBottom: 16, border: "1px solid #a5d6a7" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#2e7d32", marginBottom: 8 }}>📊 LIVE NUTRITION PREVIEW (per serving)</div>
              <NutritionGrid nutrition={previewNutrition} compact={false} />
            </div>
          )}

          <button onClick={saveRecipe} disabled={!newName.trim() || newIngredients.length === 0}
            style={{ background: newName.trim() && newIngredients.length > 0 ? "#1a3c34" : "#ccc", color: "#fff", border: "none", padding: "12px 28px", borderRadius: 10, cursor: newName.trim() && newIngredients.length > 0 ? "pointer" : "not-allowed", fontSize: 14, fontWeight: 700 }}>
            💾 Save Cuisine Profile
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
        {recipes.map((recipe) => {
          const nut = calcRecipeNutrition(recipe);
          const isSelected = selectedRecipe === recipe.id;
          return (
            <div key={recipe.id} onClick={() => setSelectedRecipe(isSelected ? null : recipe.id)}
              style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: `2px solid ${isSelected ? "#3d7a6a" : "#eee"}`, cursor: "pointer", transition: "all 0.2s", boxShadow: isSelected ? "0 4px 20px rgba(61,122,106,0.12)" : "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{recipe.name}</div>
                  <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{recipe.ingredients.length} ingredients • 1 serving</div>
                </div>
                {recipe.isDefault && <span style={{ background: "#e8f1ee", color: "#1a3c34", padding: "3px 10px", borderRadius: 10, fontSize: 10, fontWeight: 600 }}>Sample</span>}
              </div>

              <NutritionGrid nutrition={nut} compact={true} />

              {isSelected && (
                <div style={{ borderTop: "1px solid #eee", paddingTop: 14, marginTop: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#1a3c34", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Ingredients</div>
                  {recipe.ingredients.map((ing, i) => {
                    const item = groceries.find((g) => g.id === ing.groceryId);
                    const sc = item ? getSafetyColor(item.safetyTag) : { bg: "#f5f5f5", text: "#888", border: "#ddd" };
                    return (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: i % 2 === 0 ? "#faf7f2" : "#fff", borderRadius: 6, fontSize: 13, marginBottom: 2 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc.text, display: "inline-block" }} />
                          {ing.name}
                        </span>
                        <span style={{ fontWeight: 600, color: "#555" }}>{ing.grams}g</span>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#1a3c34", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Full Nutrition per Serving</div>
                    <NutritionGrid nutrition={nut} compact={false} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── NUTRITION GRID COMPONENT ─────────────────────────────────────────────────

interface NutritionGridProps {
  nutrition: NutritionTotals;
  compact: boolean;
}

function NutritionGrid({ nutrition, compact }: NutritionGridProps): React.JSX.Element {
  const items = compact
    ? [
      { l: "Calories", v: nutrition.calories, u: "kcal", warn: false },
      { l: "Potassium", v: nutrition.potassium, u: "mg", warn: nutrition.potassium > 300 },
      { l: "Phosphorus", v: nutrition.phosphorus, u: "mg", warn: nutrition.phosphorus > 200 },
      { l: "Sodium", v: nutrition.sodium, u: "mg", warn: nutrition.sodium > 300 },
    ]
    : [
      { l: "Calories", v: nutrition.calories, u: "kcal", warn: false },
      { l: "Protein", v: nutrition.protein, u: "g", warn: false },
      { l: "Carbs", v: nutrition.carbs, u: "g", warn: false },
      { l: "Sugar", v: nutrition.sugar, u: "g", warn: false },
      { l: "Fiber", v: nutrition.fiber, u: "g", warn: false },
      { l: "Fat", v: nutrition.fat, u: "g", warn: false },
      { l: "Potassium", v: nutrition.potassium, u: "mg", warn: nutrition.potassium > 300 },
      { l: "Phosphorus", v: nutrition.phosphorus, u: "mg", warn: nutrition.phosphorus > 200 },
      { l: "Sodium", v: nutrition.sodium, u: "mg", warn: nutrition.sodium > 300 },
      { l: "Calcium", v: nutrition.calcium, u: "mg", warn: false },
      { l: "Iron", v: nutrition.iron, u: "mg", warn: false },
      { l: "Vit C", v: nutrition.vitC, u: "mg", warn: false },
    ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
      {items.map((m, i) => (
        <div key={i} style={{ textAlign: "center", background: m.warn ? "#fff5f5" : "#f8f9fa", borderRadius: 8, padding: compact ? "6px 4px" : "8px 6px" }}>
          <div style={{ fontSize: 10, color: "#888", fontWeight: 600 }}>{m.l}</div>
          <div style={{ fontSize: compact ? 13 : 15, fontWeight: 700, color: m.warn ? "#c62828" : "#2d2a26" }}>{m.v}</div>
          <div style={{ fontSize: 9, color: "#aaa" }}>{m.u}</div>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: DIET PLAN
// ═══════════════════════════════════════════════════════════════════════════════

interface DietPlanPageProps {
  recipes: Recipe[];
}

function DietPlanPage({ recipes }: DietPlanPageProps): React.JSX.Element {
  const diet = SAMPLE_DIET_TABLE;

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>📋 Recommended Diet Plan</h2>
      <p style={{ color: "#666", fontSize: 14, margin: "0 0 24px" }}>Doctor-prescribed daily meal schedule for dialysis + diabetes management</p>

      <div style={{ background: "linear-gradient(135deg, #2d5a4e, #3d7a6a)", borderRadius: 16, padding: 28, color: "#fff", marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 11, opacity: 0.7, textTransform: "uppercase", letterSpacing: 1.5 }}>Patient</div>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "Playfair Display", marginTop: 4 }}>{diet.patientName}</div>
          <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>{diet.condition}</div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {([
            { l: "K Limit", v: `${diet.dailyLimits.potassium}mg`, icon: "⚡" },
            { l: "P Limit", v: `${diet.dailyLimits.phosphorus}mg`, icon: "🦴" },
            { l: "Na Limit", v: `${diet.dailyLimits.sodium}mg`, icon: "🧂" },
            { l: "Protein", v: `${diet.dailyLimits.protein}g`, icon: "🥩" },
            { l: "Calories", v: `${diet.dailyLimits.calories}`, icon: "🔥" },
          ] as const).map((limit, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 16px", textAlign: "center", minWidth: 80 }}>
              <div style={{ fontSize: 16 }}>{limit.icon}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{limit.v}</div>
              <div style={{ fontSize: 10, opacity: 0.7 }}>{limit.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", border: "1px solid #eee", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
        {diet.meals.map((meal, i) => (
          <div key={i} style={{ display: "flex", gap: 20, padding: "20px 24px", borderBottom: i < diet.meals.length - 1 ? "1px solid #f0f0f0" : "none", alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ minWidth: 80, textAlign: "center" }}>
              <div style={{ background: "#1a3c34", color: "#e8c170", borderRadius: 10, padding: "8px 12px", fontSize: 13, fontWeight: 700 }}>{meal.time}</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#1a3c34", marginBottom: 4 }}>{meal.meal}</div>
              <div style={{ fontSize: 14, color: "#444", lineHeight: 1.6 }}>{meal.items}</div>
              <div style={{ marginTop: 8, background: "#f8f6f0", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#666", fontStyle: "italic", lineHeight: 1.5 }}>
                💡 {meal.notes}
              </div>
            </div>
            {meal.recipeIds.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {meal.recipeIds.map((rid) => {
                  const r = recipes.find((rr) => rr.id === rid);
                  const nut = r ? calcRecipeNutrition(r) : null;
                  return nut && r ? (
                    <div key={rid} style={{ background: "#f0faf6", borderRadius: 10, padding: "8px 12px", fontSize: 11, border: "1px solid #c8e6c9" }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.name}</div>
                      <div>K: {nut.potassium}mg • P: {nut.phosphorus}mg • Na: {nut.sodium}mg</div>
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ background: "#fff8e1", borderRadius: 14, padding: 24, border: "1px solid #ffe082", marginTop: 24 }}>
        <h4 style={{ margin: "0 0 12px", color: "#f57f17" }}>⚠️ Important Reminders</h4>
        <div style={{ fontSize: 13, color: "#555", lineHeight: 1.8 }}>
          <p style={{ margin: "0 0 8px" }}>• This diet plan is a general guideline. Your nephrologist may adjust portions based on your latest lab results.</p>
          <p style={{ margin: "0 0 8px" }}>• Always soak high-potassium vegetables (potato, drumstick) in water for 2+ hours and discard the water before cooking.</p>
          <p style={{ margin: "0 0 8px" }}>• Track your fluid intake carefully — total daily fluid includes water, tea, rasam, sambar liquid, buttermilk.</p>
          <p style={{ margin: 0 }}>• If your blood sugar spikes after a meal, reduce rice portion and increase low-potassium vegetables.</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: INTAKE SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════

function IntakePage(): React.JSX.Element {
  const diet = SAMPLE_DIET_TABLE;
  const todayLog = INTAKE_LOG[0];

  const consumed: Record<string, number> = { calories: 0, protein: 0, carbs: 0, sugar: 0, potassium: 0, phosphorus: 0, sodium: 0, calcium: 0, iron: 0, fat: 0, fiber: 0, vitC: 0 };

  interface SimItem {
    name: string;
    nut: Record<string, number>;
  }

  const simData: SimItem[] = [
    { name: "Plain Idli (2 pieces)", nut: calcRecipeNutrition(SAMPLE_RECIPES[0]) as unknown as Record<string, number> },
    { name: "Apple (100g)", nut: { calories: 52, protein: 0.3, carbs: 13.8, sugar: 10.4, potassium: 107, phosphorus: 11, sodium: 1, calcium: 6, iron: 0.1, fat: 0.2, fiber: 2.4, vitC: 4.6 } },
    { name: "Sorakkai Kootu (1 Bowl)", nut: calcRecipeNutrition(SAMPLE_RECIPES[3]) as unknown as Record<string, number> },
    { name: "Rice (1 cup cooked)", nut: { calories: 195, protein: 4.1, carbs: 42, sugar: 0.2, potassium: 53, phosphorus: 65, sodium: 2, calcium: 15, iron: 0.3, fat: 0.5, fiber: 0.6, vitC: 0 } },
    { name: "Sambar (1 Bowl)", nut: calcRecipeNutrition(SAMPLE_RECIPES[1]) as unknown as Record<string, number> },
    { name: "Rice (1 cup cooked)", nut: { calories: 195, protein: 4.1, carbs: 42, sugar: 0.2, potassium: 53, phosphorus: 65, sodium: 2, calcium: 15, iron: 0.3, fat: 0.5, fiber: 0.6, vitC: 0 } },
  ];

  simData.forEach((d) => {
    Object.keys(consumed).forEach((k) => { consumed[k] += d.nut[k] || 0; });
  });
  Object.keys(consumed).forEach((k) => { consumed[k] = Math.round(consumed[k] * 10) / 10; });

  const limits = diet.dailyLimits;

  const getBarColor = (value: number, limit: number): string => {
    const pct = (value / limit) * 100;
    if (pct > 100) return "#c62828";
    if (pct > 85) return "#f57f17";
    return "#2e7d32";
  };

  interface TrackedNutrient {
    key: string;
    label: string;
    limit: number;
    unit: string;
    icon: string;
  }

  const trackedNutrients: TrackedNutrient[] = [
    { key: "potassium", label: "Potassium (K)", limit: limits.potassium, unit: "mg", icon: "⚡" },
    { key: "phosphorus", label: "Phosphorus (P)", limit: limits.phosphorus, unit: "mg", icon: "🦴" },
    { key: "sodium", label: "Sodium (Na)", limit: limits.sodium, unit: "mg", icon: "🧂" },
    { key: "protein", label: "Protein", limit: limits.protein, unit: "g", icon: "🥩" },
    { key: "calories", label: "Calories", limit: limits.calories, unit: "kcal", icon: "🔥" },
    { key: "carbs", label: "Carbohydrates", limit: limits.carbs, unit: "g", icon: "🍚" },
    { key: "sugar", label: "Sugar", limit: limits.sugar, unit: "g", icon: "🍬" },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>📊 Daily Intake Summary</h2>
      <p style={{ color: "#666", fontSize: 14, margin: "0 0 24px" }}>Track what you've eaten today against your prescribed daily limits</p>

      <div style={{ background: "#fff", borderRadius: 14, padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, border: "1px solid #eee", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#1a3c34" }}>Sunday, February 8, 2026</div>
          <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>Patient: {diet.patientName} • {diet.condition}</div>
        </div>
        <div style={{ background: "#e8f5e9", color: "#2e7d32", padding: "6px 16px", borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
          {simData.length} items logged
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 28, marginBottom: 24, border: "1px solid #eee", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700 }}>Daily Limits Tracker</h3>
        {trackedNutrients.map((n, i) => {
          const value = consumed[n.key];
          const pct = Math.min((value / n.limit) * 100, 110);
          const color = getBarColor(value, n.limit);
          return (
            <div key={i} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{n.icon}</span> {n.label}
                </span>
                <span style={{ fontSize: 13 }}>
                  <span style={{ fontWeight: 700, color }}>{value}</span>
                  <span style={{ color: "#888" }}> / {n.limit} {n.unit}</span>
                </span>
              </div>
              <div style={{ height: 12, background: "#f0f0f0", borderRadius: 6, overflow: "hidden", position: "relative" }}>
                <div style={{ height: "100%", width: `${Math.min(pct, 100)}%`, background: color, borderRadius: 6, transition: "width 0.5s ease" }} />
                {pct > 100 && <div style={{ position: "absolute", right: 8, top: 0, fontSize: 10, color: "#c62828", fontWeight: 700, lineHeight: "12px" }}>OVER!</div>}
              </div>
              <div style={{ fontSize: 10, color: "#aaa", marginTop: 3, textAlign: "right" }}>{Math.round(pct)}% of daily limit</div>
            </div>
          );
        })}
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 28, border: "1px solid #eee", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Today's Meal Log</h3>
        {todayLog.entries.map((entry, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: i < todayLog.entries.length - 1 ? "1px solid #f0f0f0" : "none" }}>
            <div style={{ background: "#1a3c34", color: "#e8c170", borderRadius: 8, padding: "6px 12px", fontSize: 11, fontWeight: 700, minWidth: 70, textAlign: "center" }}>{entry.time}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{entry.recipe}</div>
              <div style={{ fontSize: 11, color: "#888" }}>{entry.meal}</div>
            </div>
            <div style={{ fontSize: 12, color: "#2e7d32" }}>✓</div>
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 28, border: "1px solid #eee", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Per-Item Nutritional Breakdown</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#f8f6f0", textAlign: "left" }}>
                <th style={{ padding: "10px 12px", fontWeight: 700, borderBottom: "2px solid #e0dbd4" }}>Item</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right" }}>Cal</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right" }}>Protein</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right" }}>Carbs</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right", color: "#c62828" }}>K (mg)</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right", color: "#c62828" }}>P (mg)</th>
                <th style={{ padding: "10px 8px", fontWeight: 700, borderBottom: "2px solid #e0dbd4", textAlign: "right", color: "#c62828" }}>Na (mg)</th>
              </tr>
            </thead>
            <tbody>
              {simData.map((d, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#faf7f2" }}>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>{d.name}</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>{Math.round(d.nut.calories)}</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>{Math.round(d.nut.protein * 10) / 10}g</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>{Math.round(d.nut.carbs * 10) / 10}g</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600, color: d.nut.potassium > 200 ? "#c62828" : "#2d2a26" }}>{Math.round(d.nut.potassium)}</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600, color: d.nut.phosphorus > 150 ? "#c62828" : "#2d2a26" }}>{Math.round(d.nut.phosphorus)}</td>
                  <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600 }}>{Math.round(d.nut.sodium)}</td>
                </tr>
              ))}
              <tr style={{ background: "#1a3c34", color: "#fff", fontWeight: 700 }}>
                <td style={{ padding: "10px 12px" }}>TOTAL</td>
                <td style={{ padding: "10px 8px", textAlign: "right" }}>{Math.round(consumed.calories)}</td>
                <td style={{ padding: "10px 8px", textAlign: "right" }}>{consumed.protein}g</td>
                <td style={{ padding: "10px 8px", textAlign: "right" }}>{consumed.carbs}g</td>
                <td style={{ padding: "10px 8px", textAlign: "right", color: "#e8c170" }}>{consumed.potassium}</td>
                <td style={{ padding: "10px 8px", textAlign: "right", color: "#e8c170" }}>{consumed.phosphorus}</td>
                <td style={{ padding: "10px 8px", textAlign: "right", color: "#e8c170" }}>{consumed.sodium}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE: ADMIN PANEL
// ═══════════════════════════════════════════════════════════════════════════════

interface AdminPageProps {
  groceries: GroceryItem[];
  setGroceries: React.Dispatch<React.SetStateAction<GroceryItem[]>>;
}

type GroceryFormData = Omit<GroceryItem, "id">;

function AdminPage({ groceries, setGroceries }: AdminPageProps): React.JSX.Element {
  const [editId, setEditId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [searchAdmin, setSearchAdmin] = useState<string>("");

  const emptyItem: GroceryFormData = { name: "", category: "Vegetables", calories: 0, protein: 0, carbs: 0, sugar: 0, fiber: 0, fat: 0, potassium: 0, phosphorus: 0, sodium: 0, calcium: 0, iron: 0, vitC: 0, vitB6: 0, magnesium: 0, water: 0, safetyTag: "safe", note: "" };
  const [form, setForm] = useState<GroceryFormData>(emptyItem);

  const startEdit = (item: GroceryItem): void => {
    setEditId(item.id);
    const { id, ...rest } = item;
    setForm(rest);
    setShowAdd(false);
  };

  const startAdd = (): void => {
    setShowAdd(true);
    setEditId(null);
    setForm({ ...emptyItem });
  };

  const saveItem = (): void => {
    if (!form.name.trim()) return;
    if (editId) {
      setGroceries(groceries.map((g) => g.id === editId ? { ...form, id: editId } : g));
      setEditId(null);
    } else {
      setGroceries([...groceries, { ...form, id: Date.now() }]);
      setShowAdd(false);
    }
    setForm(emptyItem);
  };

  const deleteItem = (id: number): void => {
    setGroceries(groceries.filter((g) => g.id !== id));
    if (editId === id) { setEditId(null); setForm(emptyItem); }
  };

  const filteredAdmin = groceries.filter((g) => g.name.toLowerCase().includes(searchAdmin.toLowerCase()));

  const numFields: (keyof GroceryFormData)[] = ["calories", "protein", "carbs", "sugar", "fiber", "fat", "potassium", "phosphorus", "sodium", "calcium", "iron", "vitC", "vitB6", "magnesium", "water"];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "Playfair Display", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>⚙️ Admin Panel</h2>
          <p style={{ color: "#666", fontSize: 14, margin: 0 }}>Dr. Ilangovan — Manage grocery database, validate nutrition data, add new items</p>
        </div>
        <button onClick={startAdd} style={{ background: "#1a3c34", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
          + Add New Grocery Item
        </button>
      </div>

      {(showAdd || editId) && (
        <div style={{ background: "#fff", borderRadius: 16, padding: 28, border: "2px solid #e8c170", marginBottom: 24, boxShadow: "0 4px 20px rgba(232,193,112,0.2)" }}>
          <h3 style={{ margin: "0 0 16px", fontFamily: "Playfair Display", color: "#1a3c34" }}>{editId ? "✏️ Edit Grocery Item" : "➕ Add New Grocery Item"}</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>Item Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Bitter Gourd (Pavakkai)"
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" }} />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, background: "#fff", boxSizing: "border-box" }}>
                {["Grains", "Lentils", "Vegetables", "Fruits", "Protein", "Dairy", "Nuts & Seeds", "Oils & Fats", "Spices", "Herbs", "Sweeteners", "Beverages", "Other"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={{ fontSize: 11, fontWeight: 600, color: "#1a3c34", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Nutrition per 100g</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 8, marginBottom: 16 }}>
            {numFields.map((field) => (
              <div key={field}>
                <label style={{ fontSize: 10, color: "#888", display: "block", marginBottom: 2, textTransform: "capitalize" }}>
                  {String(field).replace("vitC", "Vitamin C").replace("vitB6", "Vitamin B6")}
                </label>
                <input type="number" value={form[field] as number} onChange={(e) => setForm({ ...form, [field]: Number(e.target.value) })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", fontSize: 13, boxSizing: "border-box" }} />
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>Safety Tag</label>
              <select value={form.safetyTag} onChange={(e) => setForm({ ...form, safetyTag: e.target.value as SafetyTag })}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, background: "#fff", boxSizing: "border-box" }}>
                <option value="safe">✓ Dialysis Safe</option>
                <option value="moderate">⚠ Use Moderately</option>
                <option value="caution">⛔ Caution / Avoid</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>Doctor's Note</label>
              <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Dietary advice for this item..."
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 13, boxSizing: "border-box" }} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={saveItem} style={{ background: "#1a3c34", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
              {editId ? "💾 Update Item" : "💾 Save Item"}
            </button>
            <button onClick={() => { setEditId(null); setShowAdd(false); setForm(emptyItem); }} style={{ background: "#f5f5f5", color: "#666", border: "1px solid #ddd", padding: "10px 24px", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={{ background: "#fff", borderRadius: 16, padding: 24, border: "1px solid #eee", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
        <div style={{ marginBottom: 16 }}>
          <input value={searchAdmin} onChange={(e) => setSearchAdmin(e.target.value)} placeholder="Search items to edit..."
            style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #ddd", fontSize: 13, width: 300, maxWidth: "100%", boxSizing: "border-box" }} />
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#1a3c34", color: "#fff", textAlign: "left" }}>
                <th style={{ padding: "10px 12px" }}>Name</th>
                <th style={{ padding: "10px 8px" }}>Category</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Safety</th>
                <th style={{ padding: "10px 8px", textAlign: "right" }}>K</th>
                <th style={{ padding: "10px 8px", textAlign: "right" }}>P</th>
                <th style={{ padding: "10px 8px", textAlign: "right" }}>Na</th>
                <th style={{ padding: "10px 8px", textAlign: "right" }}>Cal</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdmin.slice(0, 20).map((item, i) => {
                const sc = getSafetyColor(item.safetyTag);
                return (
                  <tr key={item.id} style={{ background: i % 2 === 0 ? "#fff" : "#faf7f2", transition: "background 0.2s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f0faf6")} onMouseLeave={(e) => (e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#faf7f2")}>
                    <td style={{ padding: "10px 12px", fontWeight: 600, borderBottom: "1px solid #f0f0f0" }}>{item.name}</td>
                    <td style={{ padding: "10px 8px", borderBottom: "1px solid #f0f0f0", color: "#666" }}>{item.category}</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", borderBottom: "1px solid #f0f0f0" }}>
                      <span style={{ background: sc.bg, color: sc.text, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600 }}>{item.safetyTag}</span>
                    </td>
                    <td style={{ padding: "10px 8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600 }}>{item.potassium}</td>
                    <td style={{ padding: "10px 8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600 }}>{item.phosphorus}</td>
                    <td style={{ padding: "10px 8px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 600 }}>{item.sodium}</td>
                    <td style={{ padding: "10px 8px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>{item.calories}</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", borderBottom: "1px solid #f0f0f0" }}>
                      <button onClick={() => startEdit(item)} style={{ background: "#e8f1ee", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#1a3c34", marginRight: 4 }}>Edit</button>
                      <button onClick={() => deleteItem(item.id)} style={{ background: "#fce4ec", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#c62828" }}>Del</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredAdmin.length > 20 && <div style={{ textAlign: "center", padding: 12, fontSize: 12, color: "#888" }}>Showing 20 of {filteredAdmin.length} items</div>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginTop: 24 }}>
        {([
          { label: "Total Items", value: groceries.length, icon: "📦" },
          { label: "Safe Items", value: groceries.filter((g) => g.safetyTag === "safe").length, icon: "✅" },
          { label: "Moderate Items", value: groceries.filter((g) => g.safetyTag === "moderate").length, icon: "⚠️" },
          { label: "Caution Items", value: groceries.filter((g) => g.safetyTag === "caution").length, icon: "⛔" },
          { label: "Categories", value: new Set(groceries.map((g) => g.category)).size, icon: "📂" },
        ] as const).map((stat, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 12, padding: "18px 20px", textAlign: "center", border: "1px solid #eee", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1a3c34" }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
