"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import "./pointer-spotlight.css";

/** Decorative light layer. The parent keeps its own content and interactions. */
export default function PointerSpotlight({ image }: { image: string }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = layer.current;
    const area = node?.parentElement;
    if (!node || !area) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let x = 0,
      y = 0;
    let snapToPointer = false;
    const reset = () => {
      node.dataset.active = "false";
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const paint = () => {
      frame = 0;
      if (!pointer || !fine.matches || reduced.matches) {
        reset();
        return;
      }
      const rect = area.getBoundingClientRect();
      const targetX = pointer.x - rect.left;
      const targetY = pointer.y - rect.top;
      if (
        targetX < 0 ||
        targetX > rect.width ||
        targetY < 0 ||
        targetY > rect.height
      ) {
        reset();
        return;
      }
      // Scrolling moves the section beneath a stationary viewport pointer.
      // Snap in this case so the light stays directly beneath the cursor.
      if (snapToPointer || node.dataset.active !== "true") {
        x = targetX;
        y = targetY;
      } else {
        x += (targetX - x) * 0.16;
        y += (targetY - y) * 0.16;
      }
      snapToPointer = false;
      node.dataset.active = "true";
      node.style.setProperty("--light-x", `${x}px`);
      node.style.setProperty("--light-y", `${y}px`);
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5)
        frame = requestAnimationFrame(paint);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        pointer = null;
        reset();
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const reposition = () => {
      snapToPointer = true;
      schedule();
    };
    const leave = () => {
      pointer = null;
      reset();
    };
    // Capture viewport coordinates even before scrolling into this section.
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", reposition, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", reposition);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    fine.addEventListener("change", reposition);
    reduced.addEventListener("change", reposition);
    return () => {
      reset();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      fine.removeEventListener("change", reposition);
      reduced.removeEventListener("change", reposition);
    };
  }, []);
  return (
    <div ref={layer} className="pointer-spotlight" aria-hidden="true">
      <Image src={image} alt="" fill sizes="100vw" quality={75} />
      <div className="pointer-spotlight-tint" />
    </div>
  );
}
