import Image from "next/image";
import { TreatmentLink } from "@/components/TreatmentLink";
import { BookButton } from "@/components/BookButton";

type ServiceCardProps = {
    name: string;
    treatmentSlug: string;
    categorySlug: string;
    /** Existing project image path. When null, a brand-tinted fallback is shown. */
    image?: string | null;
};

/*
 * Interaction model (no nested interactive elements):
 *
 *  - "Know More" is the real <a> (TreatmentLink). Its ::after pseudo-element is
 *    stretched over the whole card, so clicking anywhere navigates.
 *  - "Book Now" is a sibling <button> raised above that layer (z-20), so it
 *    receives its own click and never triggers navigation.
 */
export function ServiceCard({
    name,
    treatmentSlug,
    categorySlug,
    image,
}: ServiceCardProps) {
    return (
        <article
            className="group relative isolate aspect-[4/3] overflow-hidden rounded-2xl
        border border-epsom-crystal/40 bg-epsom-crystal/20 shadow-md
        transition-[transform,box-shadow,border-color] duration-500 ease-out
        hover:-translate-y-1 hover:border-epsom-maroon/40 hover:shadow-2xl
        focus-within:border-epsom-maroon/60 focus-within:ring-2 focus-within:ring-epsom-maroon/50
        active:translate-y-0 active:scale-[0.985] active:shadow-md
        motion-reduce:transform-none motion-reduce:transition-none"
        >
            {/* IMAGE */}
            {image ? (
                <Image
                    src={image}
                    alt={`${name} treatment at Epsom Wellness & Longevity`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out
            group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                />
            ) : (
                <div
                    className="absolute inset-0 bg-gradient-to-br from-epsom-maroon/70 via-epsom-maroon/40 to-epsom-crystal"
                    aria-hidden="true"
                />
            )}

            {/* READABILITY GRADIENT */}
            <div
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t
          from-black/80 via-black/25 to-black/5"
                aria-hidden="true"
            />

            {/* HOVER GRADIENT (fades in for extra depth) */}
            <div
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t
          from-black/50 to-transparent opacity-0 transition-opacity duration-500
          group-hover:opacity-100 motion-reduce:transition-none"
                aria-hidden="true"
            />

            {/* CONTENT */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-4">
                <h3
                    className="font-display text-lg sm:text-xl leading-tight text-white drop-shadow-sm
            transition-transform duration-500 ease-out
            group-hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none"
                >
                    {name}
                </h3>

                <div className="flex items-center gap-3">
                    {/* KNOW MORE — stretched link covers the whole card */}
                    <TreatmentLink
                        treatmentSlug={treatmentSlug}
                        categorySlug={categorySlug}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/70
              px-3.5 text-xs font-medium text-white backdrop-blur-sm
              transition-colors duration-300
              group-hover:border-white group-hover:bg-white group-hover:text-epsom-ink
              focus-visible:outline-none
              after:absolute after:inset-0 after:z-10 after:content-['']"
                    >
                        <span>Know More</span>
                        <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
                        >
                            &rarr;
                        </span>
                        <span className="sr-only"> about {name}</span>
                    </TreatmentLink>

                    {/* BOOK NOW — raised above the stretched link */}
                    <BookButton
                        className="relative z-20 inline-flex min-h-9 items-center rounded-full bg-epsom-maroon
              px-3.5 text-xs font-medium text-white shadow-md
              transition-[filter,box-shadow] duration-300
              hover:brightness-110 hover:shadow-lg active:brightness-95"
                    >
                        Book Now
                    </BookButton>
                </div>
            </div>
        </article>
    );
}

export default ServiceCard;