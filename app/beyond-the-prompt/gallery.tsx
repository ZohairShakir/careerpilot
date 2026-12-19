"use client";

import Image from "next/image";
import { useState } from "react";

const images = [
  { src: "/assets/beyond-the-prompt-front-mockup.png", alt: "Beyond the Prompt front cover shown as a book mockup", label: "Front cover", width: 1254, height: 1254 },
  { src: "/assets/beyond-the-prompt-full-cover-no-isbn.png", alt: "Beyond the Prompt complete cover artwork with back, spine, and front", label: "Full cover", width: 1536, height: 1024 },
  { src: "/assets/beyond-the-prompt-back-mockup-no-isbn.png", alt: "Beyond the Prompt back cover shown as a book mockup", label: "Back cover", width: 1254, height: 1254 },
] as const;

export default function BeyondGallery() {
  const [active, setActive] = useState(0);
  return <div className="beyond-gallery">
    <div className="beyond-gallery-main">
      <Image key={images[active].src} src={images[active].src} alt={images[active].alt} width={images[active].width} height={images[active].height} sizes="(max-width: 900px) 100vw, 48vw" priority />
    </div>
    <div className="beyond-gallery-thumbs" aria-label="Book cover views">
      {images.map((item, index) => <button key={item.src} type="button" className={active === index ? "is-active" : ""} aria-label={`Show ${item.label.toLowerCase()}`} aria-pressed={active === index} onClick={() => setActive(index)}><Image src={item.src} alt="" width={180} height={180} sizes="100px" /><span>{item.label}</span></button>)}
    </div>
    <p className="beyond-gallery-note">Cover mockups show the digital book artwork. The product will be delivered as a PDF.</p>
  </div>;
}
