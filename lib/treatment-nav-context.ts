const storageKey = (treatmentSlug: string) =>
  `epsom:treatment-category:${treatmentSlug}`;

export function setTreatmentCategoryContext(
  treatmentSlug: string,
  categorySlug: string
) {
  if (!treatmentSlug || !categorySlug) return;
  try {
    sessionStorage.setItem(storageKey(treatmentSlug), categorySlug);
  } catch {
    // sessionStorage can be unavailable in private mode.
  }
}

export function getTreatmentCategoryContext(treatmentSlug: string): string | null {
  if (!treatmentSlug) return null;
  try {
    const value = sessionStorage.getItem(storageKey(treatmentSlug));
    return value && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}
