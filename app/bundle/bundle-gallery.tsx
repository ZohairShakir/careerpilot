"use client";

import Image from "next/image";
import { useState } from "react";

type GalleryItem = { src: string; alt: string; width: number; height: number; label: string; fit: "cover" | "contain" };

const gallery: readonly GalleryItem[] = [
  {
    src: "/assets/careerpilot-bundle-gallery.png",
    alt: "The CareerPilot job-search bundle: Blueprint, Quick Start guide, 30-day plan, resume template, checklist and tracker",
    width: 1254,
    height: 1254,
    label: "Complete bundle",
    fit: "cover",
  },
  {
    src: "/assets/careerpilot-blueprint-gallery.png",
    alt: "The AI Job Search Blueprint book cover",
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
  const active = gallery[activeIndex];

  return <section className="bundle-gallery" aria-label="CareerPilot bundle previews">
    <div className={`bundle-gallery-main ${active.fit === "contain" ? "is-contain" : ""}`}>
      <Image key={active.src} src={active.src} alt={active.alt} width={active.width} height={active.height} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 48vw, 650px" priority={activeIndex === 0} />
      <span className="bundle-gallery-count" aria-hidden="true">{activeIndex + 1} / {gallery.length}</span>
    </div>
    <div className="bundle-gallery-thumbnails" role="list" aria-label="Choose a bundle preview">
      {gallery.map((item, index) => <button type="button" role="listitem" className={index === activeIndex ? "is-active" : ""} key={item.src} onClick={() => setActiveIndex(index)} aria-label={`Show ${item.label}`} aria-pressed={index === activeIndex}>
        <Image src={item.src} alt="" width={item.width} height={item.height} sizes="92px" />
      </button>)}
    </div>
  </section>;
}
