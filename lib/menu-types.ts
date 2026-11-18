/** One treatment row in the menu (after flattening). */
export type MenuFlatItem = {
  groupTitle: string;
  title: string;
  description: string;
  durationMeta?: string;
  /** Placeholder until real pricing; single value or keyed by duration variant later. */
  price: number;
};

export type MenuItemPage = {
  items: MenuFlatItem[];
};

export type MenuRawSection = {
  h: string;
  x?: [string, string, string?][];
  n?: [string, string?][];
};

export type MenuCategory = {
  id: string;
  title: string;
  intro: string;
  sections: MenuRawSection[];
};

/** Reference JSON shape from approval site (`var M`). */
export type MenuReferenceCategory = {
  id: string;
  t: string;
  i: string;
  g: MenuRawSection[];
};