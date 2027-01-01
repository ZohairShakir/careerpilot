"use client";

import { useRef, useState } from "react";
import Image from "next/image";

const testimonials = [
  {
    name: "Zoya Khan",
    image: "/assets/readers/zoya-khan.jpg",
    quote: "Honestly, I thought I knew GenAI until I read this. There's so much more to it than just writing prompts!",
  },
  {
    name: "Advait Kulkarni",
    image: "/assets/readers/advait-kulkarni.jpg",
    quote: "Really liked how everything was explained. Didn't feel like I was reading another complicated AI textbook.",
  },
  {
    name: "Rhea Chatterjee",
    image: "/assets/readers/rhea-chatterjee.jpg",
    quote: "The practical examples were my favourite part. It actually made me want to experiment and build things with AI.",
  },
  {
    name: "Kabir Sethi",
    image: "/assets/readers/kabir-sethi.jpg",
    quote: "Bought it out of curiosity, ended up learning way more than I expected. Definitely worth the read.",
  },
] as const;

export default function BookTestimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function show(index: number) {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !first || !card) return;
    track.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setActive(index);
  }

  function updateActive() {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    const cards = Array.from(track.children) as HTMLElement[];
    const firstLeft = cards[0]?.offsetLeft || 0;
    let closest = 0;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft - firstLeft + card.clientWidth / 2;
      if (Math.abs(cardCenter - center) < distance) {
        distance = Math.abs(cardCenter - center);
        closest = index;
      }
    });
    setActive(closest);
  }

  return <section className="cp-reader-carousel" aria-labelledby="cp-reader-carousel-title">
    <h2 id="cp-reader-carousel-title">What readers are saying</h2>
    <div className="cp-reader-track" ref={trackRef} onScroll={updateActive} onKeyDown={(event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); show(Math.min(active + 1, testimonials.length - 1)); }
      if (event.key === "ArrowLeft") { event.preventDefault(); show(Math.max(active - 1, 0)); }
    }} tabIndex={0} aria-label="Reader testimonials">
      {testimonials.map(({ name, image, quote }, index) => <article className="cp-reader-card" key={name} aria-label={`${index + 1} of ${testimonials.length}: ${name}`}>
        <div className="cp-reader-byline"><Image src={image} alt="" width={54} height={54} sizes="54px" /><div><strong>{name}</strong><span>Beyond the Prompt reader</span></div></div>
        <blockquote>“{quote}”</blockquote>
      </article>)}
    </div>
    <div className="cp-reader-dots" aria-label="Choose a reader quote">
      {testimonials.map(({ name }, index) => <button key={name} type="button" aria-label={`Show ${name}'s quote`} aria-current={active === index ? "true" : undefined} onClick={() => show(index)} />)}
    </div>
    <p className="cp-reader-portrait-note">Portraits are illustrative.</p>
  </section>;
}
