"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_MENU_CATEGORY_ID,
  menuCategories,
} from "@/content/menu";
import type { MenuEntry, MenuGroup } from "@/lib/menu-types";
import { siteConfig, whatsappChatUrl } from "@/lib/site";

type SalonAudience = "women" | "men";

type DisplayGroup = {
  id: string;
  groupTitle: string;
  entries: MenuEntry[];
};

function getGroupEntries(group: MenuGroup): MenuEntry[] {
  return group.treatments ?? group.services ?? [];
}

function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

function splitDurations(duration?: string): string[] {
  if (!duration) return [];
  if (!duration.includes("·")) return [duration.trim()];

  const parts = duration
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);

  const unit = parts[parts.length - 1].replace(/^[\d–-]+\s*/, "");

  return parts.map((part) =>
    /^[\d–-]+$/.test(part) && unit ? `${part} ${unit}` : part
  );
}

function getSalonAudience(groupTitle: string): SalonAudience | null {
  const normalizedTitle = groupTitle.replace(/^§/, "").trim().toLowerCase();
  if (normalizedTitle === "women") return "women";
  if (normalizedTitle === "men") return "men";
  return null;
}

function getSalonGroups(
  groups: MenuGroup[],
  audience: SalonAudience
): DisplayGroup[] {
  let currentAudience: SalonAudience = "women";

  return groups.flatMap((group, index) => {
    const markerAudience = getSalonAudience(group.groupTitle);

    if (markerAudience) {
      currentAudience = markerAudience;
      return [];
    }

    if (currentAudience !== audience) return [];

    const entries = getGroupEntries(group);
    if (entries.length === 0) return [];

    return [{
      id: `${index}-${group.groupTitle}`,
      groupTitle: group.groupTitle,
      entries,
    }];
  });
}

function getRegularGroups(groups: MenuGroup[]): DisplayGroup[] {
  return groups.flatMap((group, index) => {
    if (getSalonAudience(group.groupTitle)) return [];

    const entries = getGroupEntries(group);
    if (entries.length === 0) return [];

    return [{
      id: `${index}-${group.groupTitle}`,
      groupTitle: group.groupTitle,
      entries,
    }];
  });
}

function countServices(groups: MenuGroup[]): number {
  return groups.reduce(
    (total, group) => total + getGroupEntries(group).length,
    0
  );
}

export function MenuExperience() {
  const [categoryId, setCategoryId] = useState(
    menuCategories.some((category) => category.id === "luxury-spa")
      ? "luxury-spa"
      : DEFAULT_MENU_CATEGORY_ID
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [openEntryId, setOpenEntryId] = useState<string | null>(null);
  const [salonAudience, setSalonAudience] = useState<SalonAudience>("women");

  const selectedCategory =
    menuCategories.find((category) => category.id === categoryId) ??
    menuCategories[0];

  const isSalon = selectedCategory?.id === "salon";
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

  const allSalonWomenGroups = useMemo(
    () => selectedCategory && isSalon
      ? getSalonGroups(selectedCategory.groups, "women")
      : [],
    [isSalon, selectedCategory]
  );

  const allSalonMenGroups = useMemo(
    () => selectedCategory && isSalon
      ? getSalonGroups(selectedCategory.groups, "men")
      : [],
    [isSalon, selectedCategory]
  );

  const allSalonWomenCount = allSalonWomenGroups.reduce(
    (total, group) => total + group.entries.length,
    0
  );
  const allSalonMenCount = allSalonMenGroups.reduce(
    (total, group) => total + group.entries.length,
    0
  );

  const visibleGroups = useMemo(() => {
    if (!selectedCategory) return [];

    const sourceGroups = isSalon
      ? getSalonGroups(selectedCategory.groups, salonAudience)
      : getRegularGroups(selectedCategory.groups);

    if (!normalizedQuery) return sourceGroups;

    return sourceGroups
      .map((group) => ({
        ...group,
        entries: group.entries.filter((entry) => {
          const searchableText = [
            group.groupTitle,
            entry.name,
            entry.description ?? "",
            entry.duration ?? "",
          ].join(" ").toLocaleLowerCase();

          return searchableText.includes(normalizedQuery);
        }),
      }))
      .filter((group) => group.entries.length > 0);
  }, [isSalon, normalizedQuery, salonAudience, selectedCategory]);

  const visibleServiceCount = visibleGroups.reduce(
    (total, group) => total + group.entries.length,
    0
  );

  const phones = siteConfig.contact.phones;
  const primaryPhone = phones[0];
  const whatsappUrl = whatsappChatUrl();

  function handleCategoryChange(nextCategoryId: string) {
    setCategoryId(nextCategoryId);
    setSearchQuery("");
    setOpenGroupId(null);
    setOpenEntryId(null);
    setSalonAudience("women");
  }

  function toggleGroup(groupId: string) {
    setOpenGroupId((current) => current === groupId ? null : groupId);
  }

  return (
    <main className="epsom-menu min-h-screen overflow-x-clip bg-[#FAF0D9] pb-32 text-[#2A2118]">
      <style>{`
        .epsom-menu .menu-scrollbar-hidden {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .epsom-menu .menu-scrollbar-hidden::-webkit-scrollbar {
          display: none;
        }
        .epsom-menu .menu-accordion-content {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 360ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 260ms ease;
        }
        .epsom-menu .menu-accordion-content[data-open="true"] {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .epsom-menu .menu-accordion-inner {
          min-height: 0;
          overflow: hidden;
        }
        .epsom-menu .menu-service-content {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 220ms ease;
        }
        .epsom-menu .menu-service-content[data-open="true"] {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .epsom-menu .menu-service-inner {
          min-height: 0;
          overflow: hidden;
        }
        .epsom-menu .menu-service-chevron {
          transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .epsom-menu .menu-service-chevron[data-open="true"] {
          transform: rotate(45deg);
        }
        .epsom-menu .menu-chevron {
          transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .epsom-menu .menu-chevron[data-open="true"] {
          transform: rotate(45deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .epsom-menu *,
          .epsom-menu *::before,
          .epsom-menu *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Horizontal category navigation */}
      <nav
        aria-label="Menu categories"
        className="sticky top-[88px] z-40 border-y border-[#E6D8C0] bg-[#FAF0D9]/95 px-3 py-3 backdrop-blur-md md:top-[104px] sm:px-5"
      >
        <div className="menu-scrollbar-hidden mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto sm:justify-center">
          {menuCategories.map((category) => {
            const active = category.id === categoryId;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategoryChange(category.id)}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:px-5 sm:text-sm ${active
                  ? "border-[#D39645] bg-[#D39645] text-[#2A2118] shadow-[0_5px_14px_rgba(211,150,69,0.24)] hover:-translate-y-0.5 hover:bg-[#F5B64E] hover:border-[#F5B64E] hover:shadow-[0_8px_18px_rgba(211,150,69,0.28)]"
                  : "border-[#E3D5BE] bg-[#F3E6C4] text-[#5B4937] hover:-translate-y-0.5 hover:border-[#D39645] hover:bg-[#D39645] hover:text-[#2A2118] hover:shadow-[0_6px_16px_rgba(211,150,69,0.20)]"
                  }`}
              >
                {category.title}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Search bar: full width, matching the reference page. */}
        <section className="mx-auto mt-5 max-w-4xl sm:mt-7">
          <label className="relative block min-w-0">
            <span className="sr-only">Search treatments and services</span>

            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#987A58]"
            >
              <circle
                cx="10.8"
                cy="10.8"
                r="6.8"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="m16 16 4.2 4.2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={
                isSalon
                  ? "Search salon services..."
                  : "Search treatments and services..."
              }
              className="h-12 w-full rounded-full border border-[#E3D5BE] bg-[#FFF8EC] pl-12 pr-11 text-xs text-[#2A2118] shadow-[0_6px_20px_rgba(42,33,24,0.045)] outline-none transition placeholder:text-[#A99579] focus:border-[#D39645] focus:ring-2 focus:ring-[#D39645]/20 sm:h-14 sm:text-sm"
            />

            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#806A50] transition hover:bg-[#D39645] hover:text-[#2A2118]"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ×
                </span>
              </button>
            ) : null}
          </label>
        </section>

        {/* Category image on the left and category information on the right.
            The image path is read from the selected category's `image` field in menu.raw.json. */}
        <section className="mx-auto mt-6 grid max-w-4xl grid-cols-1 items-center gap-5 sm:mt-8 sm:grid-cols-[280px_minmax(0,1fr)] sm:gap-7 md:gap-8">
          <div
            className="relative mx-auto aspect-[1.52/1] w-full max-w-[340px] overflow-hidden bg-[#F3E6C4] sm:mx-0 sm:w-[280px] sm:max-w-none"
            style={{
              borderTopLeftRadius: "50% 34%",
              borderTopRightRadius: "50% 34%",
              borderBottomLeftRadius: "16px",
              borderBottomRightRadius: "16px",
            }}
          >
            {selectedCategory?.image ? (
              <img
                src={selectedCategory.image}
                alt={
                  selectedCategory.imageAlt ??
                  `${selectedCategory.title} at Epsom Wellness & Longevity`
                }
                className="absolute inset-0 h-full w-full object-cover"
                loading="eager"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[#80694A]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="9"
                    cy="10"
                    r="2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <path
                    d="m5 18 5-5 3 3 2-2 4 4"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-xs font-semibold">
                  Add image path in menu.raw.json
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 text-center sm:text-left">
            <h1 className="font-display text-3xl leading-tight text-[#2A2118] sm:text-4xl">
              {selectedCategory?.title}
            </h1>

            {selectedCategory?.description ? (
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#79664E] sm:text-[15px]">
                {selectedCategory.description}
              </p>
            ) : null}

            <p className="mt-3 text-xs font-semibold tracking-wide text-[#A16F37]">
              {isSalon
                ? `${allSalonWomenCount + allSalonMenCount} services`
                : `${countServices(selectedCategory?.groups ?? [])} treatments`}
            </p>
          </div>
        </section>

        {/* Separate Women and Men sections within Salon */}
        {isSalon ? (
          <nav
            aria-label="Salon audience"
            className="mx-auto mt-7 flex max-w-xl justify-center gap-2 border-b border-[#E4D6BF] pb-3"
          >
            {[
              {
                id: "women" as const,
                label: "Women",
                count: allSalonWomenCount,
              },
              {
                id: "men" as const,
                label: "Men",
                count: allSalonMenCount,
              },
            ].map((audience) => {
              const active = salonAudience === audience.id;

              return (
                <button
                  key={audience.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSalonAudience(audience.id);
                    setSearchQuery("");
                    setOpenGroupId(null);
                    setOpenEntryId(null);
                  }}
                  className={`min-w-32 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${active
                    ? "border-[#D39645] bg-[#D39645] text-[#2A2118] shadow-[0_5px_14px_rgba(211,150,69,0.20)] hover:bg-[#F5B64E]"
                    : "border-[#E3D5BE] bg-[#FFF8EC] text-[#5B4937] hover:border-[#D39645] hover:bg-[#D39645] hover:text-[#2A2118]"
                    }`}
                >
                  {audience.label}
                  <span className="ml-2 text-[11px] opacity-75">
                    {audience.count}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : null}

        {/* Expandable treatment groups */}
        <section className="mx-auto mt-7 max-w-4xl" aria-live="polite">
          {searchQuery ? (
            <p className="mb-3 text-center text-xs text-[#8D7557]">
              {visibleServiceCount} matching{" "}
              {visibleServiceCount === 1 ? "service" : "services"}
            </p>
          ) : null}

          {visibleGroups.length > 0 ? (
            <div className="divide-y divide-[#E3D5BE] border-t border-[#E3D5BE]">
              {visibleGroups.map((group) => {
                const isOpen = openGroupId === group.id;
                const detailsId = `menu-group-${categoryId}-${group.id.replace(
                  /[^a-zA-Z0-9_-]/g,
                  "-"
                )}`;

                return (
                  <article key={group.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      onClick={() => toggleGroup(group.id)}
                      className="group flex min-h-[58px] w-full items-center gap-4 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D39645]/60 sm:min-h-[64px]"
                    >
                      <span className="min-w-0 flex-1 font-display text-base text-[#4A392A] sm:text-lg">
                        {group.groupTitle}
                      </span>
                      <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#8F795D]">
                        {group.entries.length}
                      </span>
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors duration-300 ${isOpen
                          ? "bg-[#D39645] text-[#2A2118] shadow-[0_4px_10px_rgba(211,150,69,0.22)]"
                          : "bg-transparent text-[#806A50] group-hover:bg-[#F3E6C4] group-hover:text-[#2A2118]"
                          }`}
                        aria-hidden="true"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          className={`menu-chevron h-4 w-4 ${isOpen ? "rotate-45" : ""
                            }`}
                        >
                          <path
                            d="M10 4v12M4 10h12"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>

                    {/* A card grid appears directly under the expanded group. */}
                    <div
                      id={detailsId}
                      className="menu-accordion-content"
                      data-open={isOpen}
                      aria-hidden={!isOpen}
                    >
                      <div className="menu-accordion-inner">
                        <div className="rounded-2xl border border-[#E6D8C0] bg-[#F3E6C4]/55 p-3 sm:p-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {group.entries.map((entry, entryIndex) => {
                              const durations = splitDurations(entry.duration);
                              const entryId = `${categoryId}-${group.id}-${entryIndex}`;
                              const isEntryOpen = openEntryId === entryId;
                              const entryDetailsId = `service-details-${entryId.replace(
                                /[^a-zA-Z0-9_-]/g,
                                "-"
                              )}`;

                              return (
                                <article
                                  key={`${entry.name}-${entryIndex}`}
                                  className="min-w-0 overflow-hidden rounded-xl border border-[#E8DCC8] bg-[#FFF8EC] shadow-[0_5px_16px_rgba(42,33,24,0.045)] transition duration-300 hover:border-[#D39645]/70 hover:shadow-[0_10px_24px_rgba(42,33,24,0.08)]"
                                >
                                  {/* Second dropdown: expand an individual service. */}
                                  <button
                                    type="button"
                                    aria-expanded={isEntryOpen}
                                    aria-controls={entryDetailsId}
                                    onClick={() =>
                                      setOpenEntryId((current) =>
                                        current === entryId ? null : entryId
                                      )
                                    }
                                    className="group flex w-full items-center gap-3 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D39645]/60 sm:p-5"
                                  >
                                    <span className="min-w-0 flex-1 font-display text-base leading-6 text-[#2A2118] sm:text-lg">
                                      {entry.name}
                                    </span>

                                    {durations.length > 0 ? (
                                      <span className="hidden shrink-0 text-[10px] font-medium text-[#80694A] sm:inline">
                                        {durations.length === 1
                                          ? durations[0]
                                          : `${durations.length} durations`}
                                      </span>
                                    ) : null}

                                    <span
                                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors duration-300 ${isEntryOpen
                                        ? "bg-[#D39645] text-[#2A2118] shadow-[0_4px_10px_rgba(211,150,69,0.22)]"
                                        : "bg-[#F3E6C4] text-[#80694A] group-hover:bg-[#D39645] group-hover:text-[#2A2118]"
                                        }`}
                                      aria-hidden="true"
                                    >
                                      <svg
                                        viewBox="0 0 20 20"
                                        fill="none"
                                        className={`menu-service-chevron h-4 w-4 ${isEntryOpen ? "rotate-45" : ""
                                          }`}
                                      >
                                        <path
                                          d="M10 4v12M4 10h12"
                                          stroke="currentColor"
                                          strokeWidth="1.5"
                                          strokeLinecap="round"
                                        />
                                      </svg>
                                    </span>
                                  </button>

                                  <div
                                    id={entryDetailsId}
                                    className="menu-service-content"
                                    data-open={isEntryOpen}
                                    aria-hidden={!isEntryOpen}
                                  >
                                    <div className="menu-service-inner">
                                      <div className="border-t border-[#E8DCC8] px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
                                        {entry.description ? (
                                          <p className="text-xs leading-6 text-[#79664E] sm:text-sm sm:leading-7">
                                            {entry.description}
                                          </p>
                                        ) : (
                                          <p className="text-xs leading-6 text-[#79664E] sm:text-sm">
                                            Contact our team for more information about this service.
                                          </p>
                                        )}

                                        {durations.length > 0 ? (
                                          <div className="mt-3 flex flex-wrap gap-1.5">
                                            {durations.map((duration) => (
                                              <span
                                                key={duration}
                                                className="rounded-full bg-[#F3E6C4] px-2.5 py-1 text-[10px] font-semibold text-[#80694A]"
                                              >
                                                {duration}
                                              </span>
                                            ))}
                                          </div>
                                        ) : null}
                                      </div>
                                    </div>
                                  </div>
                                </article>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="border-y border-[#E3D5BE] px-5 py-10 text-center">
              <p className="font-display text-lg text-[#4A392A]">
                No matching services found
              </p>
              <p className="mt-2 text-xs text-[#8D7557]">
                Try another search or clear the search field.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 rounded-full border border-[#D39645] bg-[#D39645] px-5 py-2 text-xs font-semibold text-[#2A2118] shadow-[0_5px_14px_rgba(211,150,69,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F5B64E] hover:bg-[#F5B64E] hover:shadow-[0_8px_18px_rgba(211,150,69,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D39645]/50"
              >
                Clear search
              </button>
            </div>
          )}
        </section>
      </div>

    </main>
  );
}
