import menuRaw from "@/content/menu.raw.json";
import type { MenuCategory, MenuReferenceCategory } from "@/lib/menu-types";

export const menuCategories: MenuCategory[] =
  menuRaw as MenuReferenceCategory[];

export const DEFAULT_MENU_CATEGORY_ID =
  menuCategories[0]?.id ?? "luxury-spa";

export function getMenuCategoryById(
  id: string
): MenuCategory | undefined {
  return menuCategories.find((category) => category.id === id);
}
