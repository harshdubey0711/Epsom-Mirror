"use client";

import { usePathname } from "next/navigation";
import { siteConfig, whatsappChatUrl } from "@/lib/site";

export function StickyCta() {
  const pathname = usePathname();
  const isColaba = pathname === "/colaba" || pathname === "/colaba/";
  const waUrl = whatsappChatUrl(isColaba ? "917718810583" : siteConfig.whatsapp.number);
  const phone = isColaba
    ? "+917718810583"
    : siteConfig.contact.phones[1] || siteConfig.contact.phones[0];

  return (
    <div className="sticky-cta" aria-label="Quick actions">
      <button type="button" data-book-trigger className="sticky-cta-btn sticky-cta-book" aria-label="Book consultation">
        <i className="fa-solid fa-calendar-check" aria-hidden="true" />
        <span className="sticky-cta-label">Book</span>
      </button>
      <a href={`tel:+${phone.replace(/\D/g, "")}`} className="sticky-cta-btn sticky-cta-call" aria-label="Call us">
        <i className="fa-solid fa-phone" aria-hidden="true" />
        <span className="sticky-cta-label">Call</span>
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="sticky-cta-btn sticky-cta-wa"
        aria-label="WhatsApp us"
      >
        <i className="fa-brands fa-whatsapp" aria-hidden="true" />
        <span className="sticky-cta-label">WhatsApp</span>
      </a>
    </div>
  );
}
