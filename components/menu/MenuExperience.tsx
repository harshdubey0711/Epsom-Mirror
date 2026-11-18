"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_MENU_CATEGORY_ID, menuCategories } from "@/content/menu";
import { buildMenuPages, formatMenuPrice } from "@/lib/menu-pagination";
import { siteConfig } from "@/lib/site";

/*
 * Palette (from the live menu page)
 *   bg    #FAF0D9  page background (set by the layout/page, not this component)
 *   pill  #F3E6C4  tab track, chips, duration tags
 *   card  #FFF8EC  menu sheet surface
 *   ink   #2A2118  primary text
 *   mute  #7D6A52  secondary text
 *   acc   #1F6B63  teal: headings, links, prices, hover
 *   gold  #D39645  active tab, buttons, accent rule
 *   line  #E3D2AC  borders and dividers
 */

function formatPhoneDisplay(e164: string): string {
  const digits = e164.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return e164;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6B63]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

const goldButton =
  "bg-[#D39645] text-[#2A2118] shadow-[0_6px_18px_rgba(42,33,24,0.12)] transition-all duration-200 hover:opacity-90";

export function MenuExperience() {
  const [categoryId, setCategoryId] = useState(DEFAULT_MENU_CATEGORY_ID);
  const [pageIndex, setPageIndex] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const category = useMemo(
    () => menuCategories.find((c) => c.id === categoryId) ?? menuCategories[0],
    [categoryId]
  );

  const pages = useMemo(() => (category ? buildMenuPages(category) : []), [category]);
  const pageCount = pages.length;

  const syncPageFromScroll = useCallback(() => {
    const el = sliderRef.current;
    if (!el || el.clientWidth <= 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setPageIndex(Math.min(Math.max(0, i), Math.max(0, pageCount - 1)));
  }, [pageCount]);

  const scrollToPage = useCallback(
    (index: number) => {
      const el = sliderRef.current;
      if (!el) return;
      const clamped = Math.min(Math.max(0, index), Math.max(0, pageCount - 1));
      el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
      setPageIndex(clamped);
    },
    [pageCount]
  );

  const selectCategory = useCallback((id: string) => {
    setCategoryId(id);
    setPageIndex(0);
    const el = sliderRef.current;
    if (el) el.scrollLeft = 0;
    const tab = tabRefs.current[id];
    tab?.scrollIntoView({ inline: "center", block: "nearest" });
  }, []);

  useEffect(() => {
    setPageIndex(0);
    const el = sliderRef.current;
    if (el) el.scrollLeft = 0;
    const tab = tabRefs.current[categoryId];
    tab?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [categoryId]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    const onScroll = () => syncPageFromScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [syncPageFromScroll, categoryId, pages]);

  // Keep the active dot visible inside the scrollable dots strip
  useEffect(() => {
    dotRefs.current[pageIndex]?.scrollIntoView({
      inline: "center",
      block: "nearest",
    });
  }, [pageIndex, categoryId]);

  const phones = siteConfig.contact.phones;
  const domain = siteConfig.domain.replace(/^https?:\/\//, "");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 sm:pb-24 text-[#2A2118] overflow-x-clip">
      {/* Category tabs */}
      <nav
        className="flex gap-2.5 overflow-x-auto py-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:justify-center sm:flex-wrap overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Menu categories"
      >
        {menuCategories.map((cat) => {
          const active = cat.id === categoryId;
          return (
            <Link
              key={cat.id}
              href="/menu/"
              ref={(node) => {
                tabRefs.current[cat.id] = node;
              }}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-200 ${focusRing} ${active
                ? "bg-[#D39645] text-[#2A2118] shadow-[0_6px_18px_rgba(42,33,24,0.12)]"
                : "bg-[#F3E6C4] text-[#7D6A52] border border-[#E3D2AC] hover:border-[#1F6B63] hover:text-[#1F6B63]"
                }`}
              aria-current={active ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                selectCategory(cat.id);
              }}
            >
              {cat.title}
            </Link>
          );
        })}
      </nav>

      {/* Intro */}
      {category?.intro ? (
        <p className="mx-auto mt-10 sm:mt-12 max-w-2xl text-center text-[#7D6A52] text-base sm:text-lg leading-8">
          {category.intro}
        </p>
      ) : null}

      {/* Menu sheet */}
      <section
        className="mt-10 sm:mt-12 rounded-3xl bg-[#FFF8EC] border border-[#E3D2AC] shadow-[0_16px_40px_rgba(42,33,24,0.10)]"
        aria-label={`${category?.title} menu`}
      >
        <div
          ref={sliderRef}
          className="flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-live="polite"
          aria-label={`${category?.title} menu pages`}
        >
          {pages.map((page, pi) => {
            let lastGroup = "";
            return (
              <div
                key={`${categoryId}-page-${pi}`}
                className="flex-[0_0_100%] w-full shrink-0 snap-start snap-always min-w-0 box-border px-6 py-8 sm:px-12 sm:py-12"
              >
                {page.items.map((item, itemIndex) => {
                  const showHeading = item.groupTitle !== lastGroup;
                  if (showHeading) lastGroup = item.groupTitle;
                  const isFirstOnPage = itemIndex === 0;
                  return (
                    <article key={`${pi}-${itemIndex}-${item.title}`}>
                      {showHeading ? (
                        <header className={isFirstOnPage ? "mb-2" : "mt-12 mb-2"}>
                          <h2 className="font-display text-2xl sm:text-3xl text-[#1F6B63] leading-tight">
                            {item.groupTitle}
                          </h2>
                          <span
                            className="mt-3 block h-0.5 w-10 rounded-full bg-[#D39645]"
                            aria-hidden="true"
                          />
                        </header>
                      ) : null}

                      <div className="py-5 border-b border-[#E3D2AC] last:border-b-0">
                        <div className="flex items-baseline gap-3">
                          <h3 className="font-semibold text-[#2A2118] text-base sm:text-lg leading-snug">
                            {item.title}
                          </h3>
                          <span
                            className="flex-1 min-w-4 translate-y-[-3px] border-b border-dotted border-[#7D6A52]/40"
                            aria-hidden="true"
                          />
                          <span className="font-semibold text-[#1F6B63] text-base sm:text-lg tabular-nums shrink-0">
                            {formatMenuPrice(item.price)}
                          </span>
                        </div>

                        {item.durationMeta ? (
                          <span className="inline-block mt-2.5 text-xs font-medium text-[#1F6B63] bg-[#F3E6C4] rounded-full px-3 py-1">
                            {item.durationMeta}
                          </span>
                        ) : null}

                        {item.description ? (
                          <p className="mt-3 max-w-xl text-[#7D6A52] text-sm sm:text-[15px] leading-7">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      {/* Pagination */}
      {pageCount > 1 ? (
        <div
          className="mt-8 flex w-full max-w-full items-center justify-center gap-3 sm:gap-5"
          role="group"
          aria-label="Menu page navigation"
        >
          <button
            type="button"
            className={`flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full ${goldButton} disabled:opacity-30 disabled:pointer-events-none ${focusRing}`}
            aria-label="Previous page"
            disabled={pageIndex <= 0}
            onClick={() => scrollToPage(pageIndex - 1)}
          >
            <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true" />
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 sm:gap-2.5">
            {/* Scrollable dots strip: never pushes the arrows off-screen */}
            <div className="w-full max-w-full overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="mx-auto flex w-max min-w-full items-center justify-center gap-2 px-1">
                {pages.map((_, i) => (
                  <button
                    key={i}
                    ref={(node) => {
                      dotRefs.current[i] = node;
                    }}
                    type="button"
                    onClick={() => scrollToPage(i)}
                    aria-label={`Go to page ${i + 1}`}
                    aria-current={i === pageIndex ? "true" : undefined}
                    className={`h-2 shrink-0 rounded-full transition-all duration-300 ${focusRing} ${i === pageIndex
                      ? "w-6 bg-[#1F6B63]"
                      : "w-2 bg-[#E3D2AC] hover:bg-[#1F6B63]/40"
                      }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-[#7D6A52] tabular-nums">
              Page {pageIndex + 1} of {pageCount}
            </p>
          </div>

          <button
            type="button"
            className={`flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full ${goldButton} disabled:opacity-30 disabled:pointer-events-none ${focusRing}`}
            aria-label="Next page"
            disabled={pageIndex >= pageCount - 1}
            onClick={() => scrollToPage(pageIndex + 1)}
          >
            <i className="fa-solid fa-chevron-right text-sm" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Booking footer */}
      <div className="mt-14 sm:mt-16 w-full min-w-0 rounded-3xl border border-[#E3D2AC] bg-[#F3E6C4]/60 px-5 py-8 sm:px-10 sm:py-10 text-center">
        <p className="font-display text-xl sm:text-2xl text-[#2A2118]">Ready to book?</p>
        <p className="mt-2 text-sm sm:text-base text-[#7D6A52]">Call us and we&apos;ll find a time that suits you.</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {phones.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone}`}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${goldButton} ${focusRing}`}
            >
              <i className="fa-solid fa-phone text-xs" aria-hidden="true" />
              {formatPhoneDisplay(phone)}
            </a>
          ))}
        </div>

        <p className="mx-auto mt-6 w-full max-w-full min-w-0 px-1 text-center text-sm text-[#7D6A52] [overflow-wrap:anywhere]">
          or visit{" "}
          <a
            href={siteConfig.domain}
            className="inline-block max-w-full font-medium text-[#1F6B63] hover:underline underline-offset-4 [overflow-wrap:anywhere] break-words"
          >
            {domain}
          </a>
        </p>
      </div>
    </div>
  );
}