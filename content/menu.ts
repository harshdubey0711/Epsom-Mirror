import menuRaw from "@/content/menu.raw.json";
import type { MenuCategory, MenuReferenceCategory } from "@/lib/menu-types";

export const MENU_PLACEHOLDER_PRICE = 0;

export const menuCategories: MenuCategory[] = (menuRaw as MenuReferenceCategory[]).map((cat) => ({
  id: cat.id,
  title: cat.t,
  intro: cat.i,
  sections: cat.g,
}));

export const DEFAULT_MENU_CATEGORY_ID = menuCategories[0]?.id ?? "luxury-spa";

export function getMenuCategoryById(id: string): MenuCategory | undefined {
  return menuCategories.find((c) => c.id === id);
}