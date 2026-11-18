"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { setTreatmentCategoryContext } from "@/lib/treatment-nav-context";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  treatmentSlug: string;
  categorySlug: string;
};

export function TreatmentLink({
  treatmentSlug,
  categorySlug,
  onClick,
  ...props
}: Props) {
  return (
    <Link
      href={`/${treatmentSlug}/`}
      onClick={(event) => {
        setTreatmentCategoryContext(treatmentSlug, categorySlug);
        onClick?.(event);
      }}
      {...props}
    />
  );
}
