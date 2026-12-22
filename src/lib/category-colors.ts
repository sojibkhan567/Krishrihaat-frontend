// src/lib/category-colors.ts
import type { CropCategory } from "@/types/crop";
import { Apple, Carrot, Wheat, Fish, Droplet, Flame } from "lucide-react";

interface CategoryStyle {
  icon: typeof Apple;
  badge: string; // badge bg/text/border
  iconBg: string; // icon chip background
  accent: string; // progress bar / small accents
}

export const categoryStyles: Record<CropCategory, CategoryStyle> = {
  Fruit: {
    icon: Apple,
    badge:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    iconBg: "bg-rose-500",
    accent: "bg-rose-500",
  },
  Vegetable: {
    icon: Carrot,
    badge:
      "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-900",
    iconBg: "bg-orange-500",
    accent: "bg-orange-500",
  },
  "Rice & Grain": {
    icon: Wheat,
    badge:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    iconBg: "bg-amber-500",
    accent: "bg-amber-500",
  },
  Fish: {
    icon: Fish,
    badge:
      "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-900",
    iconBg: "bg-sky-500",
    accent: "bg-sky-500",
  },
  "Honey & Dairy": {
    icon: Droplet,
    badge:
      "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-900",
    iconBg: "bg-yellow-500",
    accent: "bg-yellow-500",
  },
  Spice: {
    icon: Flame,
    badge:
      "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900",
    iconBg: "bg-red-500",
    accent: "bg-red-500",
  },
};

export function getCategoryStyle(category: string): CategoryStyle {
  return categoryStyles[category as CropCategory] ?? categoryStyles.Fruit;
}
