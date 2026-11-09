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
    let targetX = 0,
      targetY = 0,
      x = 0,
      y = 0;
    const paint = () => {
      frame = 0;
      x += (targetX - x) * 0.16;
      y += (targetY - y) * 0.16;
      node.style.setProperty("--light-x", `${x}px`);
      node.style.setProperty("--light-y", `${y}px`);
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5)
        frame = requestAnimationFrame(paint);
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType === "touch")
        return;
      const rect = area.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (node.dataset.active !== "true") {
        x = targetX;
        y = targetY;
      }
      node.dataset.active = "true";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const reset = () => {
      node.dataset.active = "false";
      cancelAnimationFrame(frame);
      frame = 0;
    };
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", reset, { passive: true });
    fine.addEventListener("change", reset);
    reduced.addEventListener("change", reset);
    return () => {
      reset();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", reset);
      fine.removeEventListener("change", reset);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div ref={layer} className="pointer-spotlight" aria-hidden="true">
      <Image src={image} alt="" fill sizes="100vw" quality={75} />
      <div className="pointer-spotlight-tint" />
    </div>
  );
}
