"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getCategory,
  getPrimaryCategory,
  getTreatmentCategorySlugs,
} from "@/lib/site";
import { getTreatmentCategoryContext } from "@/lib/treatment-nav-context";

type Props = {
  treatmentSlug: string;
  serviceTitle: string;
};

export function ServiceBreadcrumbs({ treatmentSlug, serviceTitle }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [category, setCategory] = useState(() => getPrimaryCategory(treatmentSlug));

  useEffect(() => {
    const stored = getTreatmentCategoryContext(treatmentSlug);
    const allowed = getTreatmentCategorySlugs(treatmentSlug);
    if (stored && allowed.includes(stored)) {
      const match = getCategory(stored);
      if (match) setCategory(match);
    }

    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("from")) return;
    params.delete("from");
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }, [pathname, router, treatmentSlug]);

  return (
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        ...(category
          ? [{ label: category.name, href: `/${category.slug}/` }]
          : []),
        { label: serviceTitle },
      ]}
    />
  );
}
