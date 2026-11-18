import { MENU_PLACEHOLDER_PRICE } from "@/content/menu";
import type { MenuCategory, MenuFlatItem, MenuItemPage } from "@/lib/menu-types";

const PAGE_SIZE = 5;

export function flattenMenuCategory(category: MenuCategory): MenuFlatItem[] {
  const list: MenuFlatItem[] = [];
  let prefix = "";

  for (const section of category.sections) {
    if (section.h.charAt(0) === "§") {
      prefix = `${section.h.slice(1)} · `;
      continue;
    }

    const groupTitle = prefix + section.h;

    if (section.x) {
      for (const row of section.x) {
        const [title, description, durationMeta] = row;
        list.push({
          groupTitle,
          title,
          description: description ?? "",
          durationMeta: durationMeta || undefined,
          price: MENU_PLACEHOLDER_PRICE,
        });
      }
      continue;
    }

    if (section.n) {
      for (const row of section.n) {
        const [title, note] = row;
        list.push({
          groupTitle,
          title,
          description: note ?? "",
          price: MENU_PLACEHOLDER_PRICE,
        });
      }
    }
  }

  return list;
}

export function paginateMenuItems(items: MenuFlatItem[], pageSize = PAGE_SIZE): MenuItemPage[] {
  const pages: MenuItemPage[] = [];
  for (let k = 0; k < items.length; k += pageSize) {
    pages.push({ items: items.slice(k, k + pageSize) });
  }
  return pages.length ? pages : [{ items: [] }];
}

export function buildMenuPages(category: MenuCategory): MenuItemPage[] {
  return paginateMenuItems(flattenMenuCategory(category));
}

export function formatMenuPrice(amount: number): string {
  if (amount === 0) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}