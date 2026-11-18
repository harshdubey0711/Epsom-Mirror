import { MenuExperience } from "@/components/menu/MenuExperience";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Menu | Epsom Wellness & Longevity Mumbai",
  description:
    "Browse treatments across Luxury Spa, BioHack, Aesthetics, Head Spa, Hammam, and Salon at Epsom Wellness & Longevity.",
  path: "/menu/",
});

export default function MenuPage() {
  return (
    <main className="pt-8 md:pt-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-2">
        <h1 className="font-display text-3xl md:text-4xl text-epsom-ink text-center">Treatment Menu</h1>
        <p className="text-center text-epsom-muted text-sm mt-2 max-w-2xl mx-auto">
          Explore our full service menu. Select a category below to browse treatments and pricing.
        </p>
      </div>
      <MenuExperience />
    </main>
  );
}