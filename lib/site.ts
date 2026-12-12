import seoNavJson from "@/data/seo-nav.json";
import siteConfigJson from "@/data/site-config.json";
import type { Category, SeoNav, SiteConfig, SiteLocation, TreatmentRef } from "@/lib/types";
import type { ReactElement } from "react";

export const seoNav = seoNavJson as unknown as SeoNav;    
export const siteConfig = siteConfigJson as SiteConfig;
export const SITE_URL = siteConfig.domain;

export function whatsappChatUrl(number = siteConfig.whatsapp.number): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(
    siteConfig.whatsapp.defaultMessage
  )}`;
}

const LOCATION_PAGE_PHONES: Record<string, string> = {
  santacruz: "919867670762",
  andheri: "917400401306",
  borivali: "919967780640",
  colaba: "917718810583",
  powai: "917718812653",
};

export function locationContactForPath(pathname: string): {
  digits: string;
  tel: string;
  headerLabel: string;
  footerLabel: string;
} | null {
  const slug = pathname.split("/").filter(Boolean)[0] ?? "";
  const digits = LOCATION_PAGE_PHONES[slug];
  if (!digits) return null;

  const local = digits.slice(2);
  return {
    digits,
    tel: `+${digits}`,
    headerLabel: `+91 ${local.slice(0, 5)} ${local.slice(5)}`,
    footerLabel: `+91 ${local}`,
  };
}

export const SALON_CATEGORY: Category = {
  slug: "salon",
  name: "Salon",
  href: "salon/",
  footerLabel: "Salon",
  treatments: [
    {
      slug: "circadia-facials",
      name: "Circadia® Facials",
      bestSuitedFor: "All skin types" as unknown as ReactElement,
      description: "Professional Circadia® facials tailored to your skin's needs." as unknown as ReactElement,
    },
  ],
  bannerImage: "",
  introduction: undefined,
  cta: undefined,
  personalisedApproach: undefined,
  suitability: undefined,
  hero: undefined
};

export function getCategories(): Category[] {
  return [...seoNav.categories, SALON_CATEGORY];
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllTreatments(): TreatmentRef[] {
  const map = new Map<string, TreatmentRef>();
  for (const cat of seoNav.categories) {
    for (const t of cat.treatments) {
      if (!map.has(t.slug)) map.set(t.slug, t);
    }
  }
  return Array.from(map.values());
}

export function getTreatment(slug: string): TreatmentRef | undefined {
  return getAllTreatments().find((t) => t.slug === slug);
}

function asSlugList(value: string | string[] | undefined): string[] {
  if (typeof value === "string" && value) return [value];
  if (Array.isArray(value)) {
    return value.filter((slug): slug is string => typeof slug === "string" && slug.length > 0);
  }
  return [];
}

export function getTreatmentCategorySlugs(treatmentSlug: string): string[] {
  const fromMembership = getCategories()
    .filter((category) => category.treatments.some((treatment) => treatment.slug === treatmentSlug))
    .map((category) => category.slug);
  const fromPrimary = asSlugList(seoNav.primaryCategory[treatmentSlug]);
  return [...new Set([...fromMembership, ...fromPrimary])];
}

export function getPrimaryCategory(treatmentSlug: string): Category | undefined {
  const primarySlug =
    asSlugList(seoNav.primaryCategory[treatmentSlug])[0] ??
    getTreatmentCategorySlugs(treatmentSlug)[0];
  if (!primarySlug) return undefined;
  return getCategory(primarySlug);
}

export function getTreatmentDisplayName(slug: string, categorySlug?: string): string {
  if (categorySlug) {
    const cat = getCategory(categorySlug);
    const named = cat?.treatments.find((t) => t.slug === slug);
    if (named) return named.name;
  }
  const primary = getPrimaryCategory(slug);
  const fromPrimary = primary?.treatments.find((t) => t.slug === slug);
  return fromPrimary?.name ?? getTreatment(slug)?.name ?? slug;
}

export function getNavLocation(slug: string) {
  return seoNav.locations.find((l) => l.slug === slug);
}

export function getSiteLocation(slug: string): SiteLocation | undefined {
  return siteConfig.locations.find((l) => l.id === slug);
}

export function allDynamicSlugs(): string[] {
  const cats = getCategories().map((c) => c.slug);
  const treatments = getAllTreatments().map((t) => t.slug);
  return [...new Set([...cats, ...treatments])];
}

export function isCategorySlug(slug: string): boolean {
  return Boolean(getCategory(slug));
}

export function isTreatmentSlug(slug: string): boolean {
  return Boolean(getTreatment(slug)) && !isCategorySlug(slug);
}

export function normalizeHref(href: string): string {
  if (href.startsWith("http")) return href;
  let clean = href.replace(/^\.\//, "").replace(/\.html$/, "");
  if (clean === "" || clean === "index" || clean === "/") return "/";
  if (!clean.startsWith("/")) clean = `/${clean}`;
  if (!clean.endsWith("/")) clean = `${clean}/`;
  return clean;
}
