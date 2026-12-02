"use client";

import { useOffer } from "../offer-provider";

export default function BundleOffer() {
  const { offer, secondsRemaining } = useOffer();
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = String(secondsRemaining % 60).padStart(2, "0");
  const saving = Math.max(0, offer.regularPrice - offer.currentPrice);
  const percent = offer.regularPrice > 0 ? Math.round((saving / offer.regularPrice) * 100) : 0;

  return <div className="bundle-price" aria-label={`Current price ₹${offer.currentPrice}`}>
    <div className="bundle-price-line">
      <strong>₹{offer.currentPrice}</strong>
      <del>₹{offer.regularPrice}</del>
      {saving > 0 ? <span className="bundle-save-badge">Save {percent}%</span> : null}
    </div>
    {offer.flashActive ? <p className="bundle-flash">₹100 welcome price · {minutes}:{seconds} left</p> : <p>One-time payment</p>}
  </div>;
}
