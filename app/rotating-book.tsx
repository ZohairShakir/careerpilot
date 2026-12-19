"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function RotatingBook({ variant = "job" }: { variant?: "job" | "gen" }) {
  const bookRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(variant === "gen" ? -12 : 12);
  const pointerRef = useRef<{ id: number; x: number } | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      if (previousTime && !pointerRef.current && !motion.matches) {
        angleRef.current += Math.min(time - previousTime, 64) * 0.018;
        bookRef.current?.style.setProperty("--book-angle", `${angleRef.current}deg`);
      }
      previousTime = time;
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`brand-book-stage brand-book-stage--${variant}`}
      role="group"
      aria-label={`Rotating ${variant === "gen" ? "Beyond the Prompt" : "AI Job Search Blueprint"} book. Drag left or right to turn it, or use the arrow keys.`}
      tabIndex={0}
      onPointerDown={(event) => {
        if (event.button !== 0 || pointerRef.current) return;
        pointerRef.current = { id: event.pointerId, x: event.clientX };
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.dragging = "true";
      }}
      onPointerMove={(event) => {
        const pointer = pointerRef.current;
        if (!pointer || pointer.id !== event.pointerId) return;
        angleRef.current += (event.clientX - pointer.x) * 0.85;
        pointer.x = event.clientX;
        bookRef.current?.style.setProperty("--book-angle", `${angleRef.current}deg`);
      }}
      onPointerUp={(event) => {
        if (pointerRef.current?.id !== event.pointerId) return;
        pointerRef.current = null;
        delete event.currentTarget.dataset.dragging;
        event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={(event) => {
        if (pointerRef.current?.id !== event.pointerId) return;
        pointerRef.current = null;
        delete event.currentTarget.dataset.dragging;
      }}
      onLostPointerCapture={(event) => {
        if (pointerRef.current?.id !== event.pointerId) return;
        pointerRef.current = null;
        delete event.currentTarget.dataset.dragging;
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        angleRef.current += event.key === "ArrowRight" ? 25 : -25;
        bookRef.current?.style.setProperty("--book-angle", `${angleRef.current}deg`);
      }}
    >
      <span className="brand-book-floor-shadow" aria-hidden="true" />
      <div className="brand-book" ref={bookRef} aria-hidden="true">
        <div className="brand-book-face brand-book-front"><Image src={variant === "gen" ? "/assets/beyond-the-prompt-3d-front.png" : "/assets/book-cover.jpeg"} alt="" width={variant === "gen" ? 573 : 1054} height={variant === "gen" ? 903 : 1492} sizes="(max-width: 700px) 150px, 280px" quality={90} priority /></div>
        <div className="brand-book-face brand-book-back" />
        <div className="brand-book-face brand-book-spine" />
        <div className="brand-book-face brand-book-pages" />
        <div className="brand-book-face brand-book-top" />
        <div className="brand-book-face brand-book-bottom" />
      </div>
    </div>
  );
}
