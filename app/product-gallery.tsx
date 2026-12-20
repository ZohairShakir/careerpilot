"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ProductImage } from "./product-catalog";
import { useGenBookOffer } from "./gen-book-offer";

const twoBookImage: ProductImage = {
  src: "/assets/beyond-the-prompt-two-books.webp",
  alt: "Beyond the Prompt and The AI Job Search Blueprint books together",
  label: "Both books",
};

export default function ProductGallery({ images, title, offerAware = false }: { images: ProductImage[]; title: string; offerAware?: boolean }) {
  const { selected } = useGenBookOffer();
  const galleryImages = offerAware && selected === "two-books" ? [twoBookImage, ...images.slice(1)] : images;
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  useEffect(() => { if (offerAware) setActive(0); }, [selected, offerAware]);
  useEffect(() => {
    if (!zoom) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setZoom(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [zoom]);
  return <div className="cp-gallery" aria-label={`${title} gallery`}>
    <div className="cp-gallery-main"><Image key={galleryImages[active].src} src={galleryImages[active].src} alt={galleryImages[active].alt} fill priority={active === 0} unoptimized={offerAware && active === 0} sizes="(max-width: 850px) 90vw, 50vw" /><button type="button" aria-label="Enlarge product image" onClick={() => setZoom(true)}>⌕</button></div>
    <div className="cp-gallery-thumbs" role="tablist" aria-label="Choose product image">{galleryImages.map((image, index) => <button key={image.src} type="button" role="tab" aria-label={`Show ${image.label}`} aria-selected={active === index} onClick={() => setActive(index)}><Image src={image.src} alt="" width={96} height={96} unoptimized={offerAware && index === 0} sizes="90px" /></button>)}</div>
    {zoom ? <div className="cp-gallery-zoom" role="dialog" aria-modal="true" aria-label={`${title} enlarged image`} onClick={(event) => { if (event.target === event.currentTarget) setZoom(false); }}><button type="button" aria-label="Close enlarged image" onClick={() => setZoom(false)}>×</button><Image src={galleryImages[active].src} alt={galleryImages[active].alt} width={1200} height={1200} unoptimized={offerAware && active === 0} sizes="90vw" /></div> : null}
  </div>;
}
