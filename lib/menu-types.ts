
/** One treatment or salon service in the menu data. */
export type MenuEntry = {
  name: string;
  description?: string;
  duration?: string;
  price?: number;
  image?: string;
  imageAlt?: string;
};

/** A category group. Salon groups can contain services instead of treatments. */
export type MenuGroup = {
  groupTitle: string;
  treatments?: MenuEntry[];
  services?: MenuEntry[];
  image?: string;
  imageAlt?: string;
};

/** A complete menu category. */
export type MenuCategory = {
  id: string;
  title: string;
  description?: string;
  /** Image path for the category image slot beside the menu search bar. */
  image?: string;
  imageAlt?: string;
  groups: MenuGroup[];
};

export type MenuReferenceCategory = MenuCategory;
