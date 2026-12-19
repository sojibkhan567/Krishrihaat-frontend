export const cropCategories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof cropCategories)[number];

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CropListResponse {
  items: Crop[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
