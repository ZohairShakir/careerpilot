"use client";

import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";

type GalleryItem = { src: string; alt: string; width: number; height: number; label: string; fit: "cover" | "contain" };

const gallery: readonly GalleryItem[] = [
  {
    src: "/assets/ai-job-search-blueprint-promo.webp",
    alt: "The AI Job Search Blueprint with practical job-search outcomes on an orange background",
    width: 1254,
    height: 1254,
    label: "AI Job Search Blueprint",
    fit: "cover",
  },
  {
    src: "/assets/ai-job-search-blueprint-orange.webp",
    alt: "The AI Job Search Blueprint book on an orange background",
    width: 1254,
    height: 1254,
    label: "Blueprint",
    fit: "cover",
  },
  {
    src: "/assets/samples/quick-start.png",
    alt: "Sample page from the Quick Start guide: Your First AI-Powered Job Application, in about 75 minutes",
    width: 1072,
    height: 1516,
    label: "Quick Start sample",
    fit: "contain",
  },
  {
    src: "/assets/samples/30-day-plan.png",
    alt: "Sample page from the 30-Day Implementation Plan: Week 1, Know Your Value and Choose Your Target",
    width: 1072,
    height: 1516,
    label: "30-day plan sample",
    fit: "contain",
  },
  {
    src: "/assets/samples/blueprint-resume-match.png",
    alt: "Sample Blueprint prompt 17: Find the matches in your resume",
    width: 692,
    height: 1080,
    label: "Blueprint prompt sample",
    fit: "contain",
  },
  {
    src: "/assets/careerpilot-blueprint-reasons-gallery.webp",
    alt: "Five reasons to use The AI Job Search Blueprint",
    width: 1254,
    height: 1254,
    label: "Five reasons",
    fit: "cover",
  },
  {
    src: "/assets/careerpilot-blueprint-reviews-gallery.webp",
    alt: "Reviews for The AI Job Search Blueprint",
    width: 1254,
    height: 1254,
    label: "Reviews",
    fit: "cover",
  },
];

export default function BundleGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const active = gallery[activeIndex];
  const showPrevious = () => setActiveIndex((index) => (index - 1 + gallery.length) % gallery.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % gallery.length);
  const handleTouchStart = (event: TouchEvent<HTMLElement>) => { touchStartX.current = event.changedTouches[0]?.clientX ?? null; };
  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const distance = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 40) return;
    if (distance < 0) showNext(); else showPrevious();
  };

  return <section className="bundle-gallery" aria-label="CareerPilot bundle previews" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
    <div className={`bundle-gallery-main ${active.fit === "contain" ? "is-contain" : ""}`}>
      <Image key={active.src} src={active.src} alt={active.alt} width={active.width} height={active.height} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 48vw, 650px" priority={activeIndex === 0} />
      <div className="bundle-gallery-pagination" role="tablist" aria-label="Choose a product preview">
        {gallery.map((item, index) => <button type="button" role="tab" key={item.src} onClick={() => setActiveIndex(index)} aria-label={`Show ${item.label}`} aria-selected={index === activeIndex} className={index === activeIndex ? "is-active" : ""} />)}
      </div>
    </div>
  </section>;
}
