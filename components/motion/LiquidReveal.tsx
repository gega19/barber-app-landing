"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import "./liquid-reveal.css";

const FULL_FRAME = "M 0 0 H 1 V 1 H 0 Z";

/** A bounded SVG reveal: no filters, render-loop state or scroll interception. */
export default function LiquidReveal({
  children,
  trigger = "enter",
}: {
  children: ReactNode;
  trigger?: "enter" | "scroll";
}) {
  const id = `liquid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const host = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    const shape = path.current;
    const media = surface.current;
    if (!element || !shape || !media) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started: number | null = null;
    const draw = (progress: number) => {
      if (progress >= 1 || preference.matches) {
        shape.setAttribute("d", FULL_FRAME);
        media.style.clipPath = "none";
        return;
      }
      // The curved edge travels beyond both bounds, leaving no clipped corners.
      const edge = -0.18 + progress * 1.36;
      const wave = Math.sin(progress * Math.PI) * 0.16;
      shape.setAttribute(
        "d",
        `M 0 0 H ${edge} C ${edge + wave} .18 ${edge - wave} .38 ${edge} .5 S ${edge + wave} .82 ${edge} 1 H 0 Z`,
      );
      media.style.clipPath = `url(#${id})`;
    };
    const paint = (time: number) => {
      frame = 0;
      if (preference.matches) {
        draw(1);
        return;
      }
      if (trigger === "scroll") {
        const rect = element.getBoundingClientRect();
        draw(
          Math.max(
            0,
            Math.min(
              1,
              (window.innerHeight * 0.95 - rect.top) /
                (window.innerHeight * 0.65),
            ),
          ),
        );
      } else {
        started ??= time;
        const progress = Math.min(1, (time - started) / 850);
        draw(1 - Math.pow(1 - progress, 3));
        if (progress < 1) frame = requestAnimationFrame(paint);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const change = () => {
      started = null;
      schedule();
    };
    preference.addEventListener("change", change);
    if (trigger === "scroll") {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    const image = media.querySelector("img");
    const failed = () => draw(1);
    if (
      trigger === "enter" &&
      image &&
      !image.complete &&
      !preference.matches
    ) {
      draw(0);
      image.addEventListener("load", schedule, { once: true });
      image.addEventListener("error", failed, { once: true });
    } else {
      schedule();
    }
    return () => {
      image?.removeEventListener("load", schedule);
      image?.removeEventListener("error", failed);
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", change);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [id, trigger]);

  return (
    <div ref={host} className="liquid-reveal">
      <svg className="liquid-reveal-defs" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path ref={path} d={FULL_FRAME} />
          </clipPath>
        </defs>
      </svg>
      <div ref={surface} className="liquid-reveal-surface">
        {children}
      </div>
    </div>
  );
}
