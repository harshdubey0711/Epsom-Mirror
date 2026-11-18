"use client";

import { useEffect, useRef, type PointerEvent, type MouseEvent } from "react";
import Link from "next/link";
import { TreatmentLink } from "@/components/TreatmentLink";

type Props = {
  treatments: readonly object[];
  label?: string;
  slow?: boolean;
  viewAllHref?: string;
  categorySlug?: string;
};

const COPIES = 3;

/* Interaction tuning */
const DRAG_GAIN = 1.15; // how far the track moves per px of finger/mouse movement
const DRAG_THRESHOLD = 6; // px before a gesture is classified as horizontal/vertical
const CLICK_SUPPRESS_PX = 8; // movement after which the release won't count as a click
const INERTIA_DECAY = 3.2; // higher = momentum stops sooner
const INERTIA_MIN = 20; // px/s below which momentum stops
const INERTIA_MAX = 5000; // px/s cap on fling speed
const WHEEL_GAIN = 1; // horizontal wheel / trackpad sensitivity

function pick(t: object, keys: string[]): unknown {
  const rec = t as Record<string, unknown>;
  for (const k of keys) {
    const v = rec?.[k];
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
}

function asString(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function getTitle(t: object): string {
  return asString(pick(t, ["title", "name", "label"]));
}

function getDescription(t: object): string {
  return asString(
    pick(t, ["description", "desc", "shortDescription", "excerpt"])
  );
}

function getImage(t: object): string {
  const img = pick(t, ["image", "img", "imageSrc", "thumbnail", "src"]);
  if (typeof img === "string") return img;
  if (img && typeof img === "object" && "src" in img) {
    return asString((img as { src?: unknown }).src);
  }
  return "";
}

function getSlug(t: object): string {
  return asString(pick(t, ["slug"])).replace(/^\/|\/$/g, "");
}

function getHref(t: object): string {
  const direct = asString(pick(t, ["href", "url", "link", "path"]));
  if (direct) return direct;

  const slug = asString(pick(t, ["slug"]));
  if (slug) return `/${slug.replace(/^\/|\/$/g, "")}/`;

  return "#";
}

export function TreatmentMarquee({
  treatments,
  label,
  slow,
  viewAllHref,
  categorySlug,
}: Props) {
  const shellRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const pending = useRef(0);
  const inertia = useRef(0); // px/s momentum after a fling
  const hovering = useRef(false); // mouse hover only (touch never "hovers")
  const dragging = useRef(false);
  const dragAxis = useRef<"x" | "y" | null>(null);
  const dragStartX = useRef(0);
  const dragStartY = useRef(0);
  const dragStartOffset = useRef(0);
  const lastMoveX = useRef(0);
  const lastMoveTime = useRef(0);
  const velocity = useRef(0);
  const suppressClick = useRef(false);
  const activePointer = useRef<number | null>(null);

  const speed = slow ? 25 : 45;

  const wrapOffset = (value: number, setWidth: number) => {
    if (setWidth <= 0) return value;
    let next = value % setWidth;
    if (next < 0) next += setWidth;
    return next;
  };

  const getSetWidth = () => {
    const track = trackRef.current;
    return track ? track.scrollWidth / COPIES : 0;
  };

  const stepPx = () => {
    const slideEl = trackRef.current?.querySelector<HTMLElement>(
      ".treatment-marquee-slide"
    );
    if (!slideEl) return 320;
    const margin =
      parseFloat(window.getComputedStyle(slideEl).marginRight) || 0;
    return slideEl.getBoundingClientRect().width + margin;
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const track = trackRef.current;
      const setWidth = getSetWidth();

      if (track && setWidth > 0) {
        if (!hovering.current && !reduceMotion && !dragging.current) {
          offset.current += speed * dt;
        }

        // momentum after a fling
        if (!dragging.current && Math.abs(inertia.current) > INERTIA_MIN) {
          offset.current += inertia.current * dt;
          inertia.current *= Math.exp(-INERTIA_DECAY * dt);
        } else if (!dragging.current) {
          inertia.current = 0;
        }

        // smooth button-driven slide
        if (Math.abs(pending.current) > 0.5) {
          const step = pending.current * 0.15;
          offset.current += step;
          pending.current -= step;
        } else {
          pending.current = 0;
        }

        offset.current = wrapOffset(offset.current, setWidth);

        track.style.transform = `translate3d(${-offset.current}px,0,0)`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);

  /* Horizontal wheel / trackpad swipe on desktop */
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const onWheel = (event: WheelEvent) => {
      const horizontal =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey;
      if (!horizontal) return; // let normal vertical page scroll through

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
      const delta =
        (Math.abs(event.deltaX) > 0 ? event.deltaX : event.deltaY) * unit;
      if (delta === 0) return;

      event.preventDefault();
      inertia.current = 0;
      pending.current = 0;
      offset.current = wrapOffset(
        offset.current + delta * WHEEL_GAIN,
        getSetWidth()
      );
    };

    shell.addEventListener("wheel", onWheel, { passive: false });
    return () => shell.removeEventListener("wheel", onWheel);
  }, []);

  const slide = (direction: 1 | -1) => {
    inertia.current = 0;
    pending.current += direction * stepPx();
  };

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") hovering.current = true;
  };

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") hovering.current = false;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button")) return;

    dragging.current = false;
    dragAxis.current = null;
    activePointer.current = event.pointerId;
    dragStartX.current = event.clientX;
    dragStartY.current = event.clientY;
    dragStartOffset.current = offset.current;
    lastMoveX.current = event.clientX;
    lastMoveTime.current = performance.now();
    velocity.current = 0;
    inertia.current = 0; // catch the track on touch-down
    pending.current = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;

    const dx = event.clientX - dragStartX.current;
    const dy = event.clientY - dragStartY.current;

    if (!dragAxis.current) {
      if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      dragAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (dragAxis.current === "y") {
        activePointer.current = null;
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.cursor = "grabbing";
    }

    if (dragAxis.current !== "x") return;

    const setWidth = getSetWidth();
    dragging.current = true;
    if (Math.abs(dx) > CLICK_SUPPRESS_PX) suppressClick.current = true;

    const nextOffset = dragStartOffset.current - dx * DRAG_GAIN;
    offset.current = wrapOffset(nextOffset, setWidth);
    pending.current = 0;

    // track release velocity (px/s of offset), smoothed
    const now = performance.now();
    const dtMs = now - lastMoveTime.current;
    if (dtMs > 0) {
      const instant = (-(event.clientX - lastMoveX.current) * DRAG_GAIN) / (dtMs / 1000);
      velocity.current = velocity.current * 0.6 + instant * 0.4;
    }
    lastMoveX.current = event.clientX;
    lastMoveTime.current = now;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = "";

    if (dragging.current) {
      const idle = performance.now() - lastMoveTime.current;
      // a pause before release means no fling
      inertia.current =
        idle > 80
          ? 0
          : Math.max(-INERTIA_MAX, Math.min(INERTIA_MAX, velocity.current));
    }

    dragging.current = false;
    dragAxis.current = null;
    activePointer.current = null;
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  };

  const items: readonly object[] = Array.isArray(treatments)
    ? treatments
    : [];

  const renderSet = (copy: number) => [
    ...items.map((t, i) => (
      <div
        key={`${copy}-${i}`}
        className="treatment-marquee-slide"
        aria-hidden={copy > 0}
      >
        {categorySlug && getSlug(t) ? (
          <TreatmentLink
            treatmentSlug={getSlug(t)}
            categorySlug={categorySlug}
            className="treatment-card"
            tabIndex={copy > 0 ? -1 : 0}
          >
            <div className="treatment-card-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImage(t)}
                alt={getTitle(t)}
                loading="lazy"
                draggable={false}
              />
            </div>
            <div className="treatment-card-body">
              <h3 className="font-display text-lg text-epsom-ink">
                {getTitle(t)}
              </h3>
              <p className="text-sm text-epsom-muted mt-1">
                {getDescription(t)}
              </p>
              <span className="treatment-card-rule" />
            </div>
          </TreatmentLink>
        ) : (
          <Link
            href={getHref(t)}
            className="treatment-card"
            tabIndex={copy > 0 ? -1 : 0}
            draggable={false}
          >
            <div className="treatment-card-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImage(t)}
                alt={getTitle(t)}
                loading="lazy"
                draggable={false}
              />
            </div>
            <div className="treatment-card-body">
              <h3 className="font-display text-lg text-epsom-ink">
                {getTitle(t)}
              </h3>
              <p className="text-sm text-epsom-muted mt-1">
                {getDescription(t)}
              </p>
              <span className="treatment-card-rule" />
            </div>
          </Link>
        )}
      </div>
    )),
  ];

  return (
    <div
      ref={shellRef}
      className="marquee-shell w-full max-w-none px-0"
      aria-label={label}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <div
        ref={trackRef}
        className="treatment-marquee-track"
        style={{
          touchAction: "pan-y",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          cursor: "grab",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {Array.from({ length: COPIES }, (_, c) => renderSet(c))}
      </div>

      <div className="marquee-nav">
        <button
          type="button"
          className="marquee-btn"
          aria-label="Previous"
          onClick={() => slide(-1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="marquee-btn"
          aria-label="Next"
          onClick={() => slide(1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default TreatmentMarquee;