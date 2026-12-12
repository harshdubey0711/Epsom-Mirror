import type { MenuCategory, MenuEntry } from "@/lib/menu-types";

const PAGE_SIZE = 5;
const MENU_PLACEHOLDER_PRICE = 0;

export type MenuFlatItem = {
  groupTitle: string;
  title: string;
  description: string;
  durationMeta?: string;
  price: number;
  image?: string;
  imageAlt?: string;
};


export type MenuItemPage = {
  items: MenuFlatItem[];
};

function entriesForGroup(group: MenuCategory["groups"][number]): MenuEntry[] {
  return group.treatments ?? group.services ?? [];
}

export function flattenMenuCategory(category: MenuCategory): MenuFlatItem[] {
  const list: MenuFlatItem[] = [];

  for (const group of category.groups) {
    for (const entry of entriesForGroup(group)) {
      list.push({
        groupTitle: group.groupTitle,
        title: entry.name,
        description: entry.description ?? "",
        durationMeta: entry.duration,
        price: entry.price ?? MENU_PLACEHOLDER_PRICE,
        image: entry.image ?? group.image,
        imageAlt: entry.imageAlt ?? group.imageAlt,
      });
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
