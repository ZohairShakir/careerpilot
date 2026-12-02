"use client";

import { useOffer } from "../offer-provider";

export default function BundleOffer() {
  const { offer } = useOffer();
  const saving = Math.max(0, offer.regularPrice - offer.currentPrice);
  const percent = offer.regularPrice > 0 ? Math.round((saving / offer.regularPrice) * 100) : 0;

  return <div className="bundle-price" aria-label={`Current price ₹${offer.currentPrice}`}>
    <div className="bundle-price-line">
      <strong>₹{offer.currentPrice}</strong>
      {saving > 0 ? <del>₹{offer.regularPrice}</del> : null}
      {saving > 0 ? <span className="bundle-save-badge">Save {percent}%</span> : null}
    </div>
    <p>One-time payment</p>
  </div>;
}
