/*
 * Optional per-treatment image overrides for the "Our Services" cards.
 *
 * Image resolution order (see ServiceCard usage in app/[slug]/page.tsx):
 *   1. This map            -> serviceCardImages[treatmentSlug]
 *   2. treatment.image     -> if the treatment data already has one
 *   3. services[slug].featureImage -> existing service page asset
 *
 * Only add entries for files that already exist in /public.
 * Example:
 *   "hydrafacial": "/images/services/hydrafacial-card.webp",
 */
const serviceCardImages: Record<string, string> = {};

export default serviceCardImages;