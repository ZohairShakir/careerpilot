"use client";

import { useState } from "react";
import Image from "next/image";

const editions = {
  book: { title: "The digital book", price: 299, description: "Beyond the Prompt as a downloadable PDF." },
  bundle: { title: "Gen AI bundle", price: 399, description: "Additional bundle files and details are coming soon." },
} as const;

export default function OfferPicker() {
  const [edition, setEdition] = useState<keyof typeof editions>("book");
  const selected = editions[edition];
  return <><div className="beyond-picker" id="choose" aria-labelledby="beyond-picker-title">
    <div className="beyond-picker-title"><h2 id="beyond-picker-title">Choose your edition</h2><p>One-time digital purchase</p></div>
    <div className="beyond-picker-options" role="radiogroup" aria-label="Beyond the Prompt edition">
      {(Object.keys(editions) as Array<keyof typeof editions>).map(key => <label key={key} className={edition === key ? "is-selected" : ""}><input type="radio" name="beyond-edition" value={key} checked={edition === key} onChange={() => setEdition(key)} /><span>{editions[key].title}</span><strong>₹{editions[key].price}</strong></label>)}
    </div>
    <p className="beyond-picker-description">{selected.description}</p>
    <button type="button" disabled>{edition === "book" ? "Book coming soon" : "Bundle coming soon"}</button>
    <small>Purchases open after the PDF and bundle files are ready.</small>
  </div>
    <a className="beyond-sticky-bar" href="#choose" aria-label={`View ${selected.title} options, ₹${selected.price}`}>
      <span className="beyond-sticky-product"><Image src="/assets/beyond-the-prompt-front-mockup.png" alt="" width={1254} height={1254} sizes="54px" /><span><strong>{selected.title}</strong><small>Beyond the Prompt · Digital</small><em>₹{selected.price}</em></span></span>
      <span className="beyond-sticky-cta" aria-hidden="true">View options</span>
    </a>
  </>;
}
