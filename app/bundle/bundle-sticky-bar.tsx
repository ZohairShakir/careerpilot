"use client";

import PurchaseButton from "../purchase-button";
import { useOffer } from "../offer-provider";
import Image from "next/image";

export default function BundleStickyBar() {
  const { offer } = useOffer();
  const hasDiscount = offer.regularPrice > offer.currentPrice;
  return <PurchaseButton className="bundle-sticky-bar" ariaLabel="Get the CareerPilot system" placement="bundle_sticky_bar">
    <span className="bundle-sticky-product">
      <Image src="/assets/ai-job-search-blueprint-orange.webp" alt="" width={1254} height={1254} sizes="56px" />
      <span><strong>CareerPilot system</strong><small>6 digital resources</small><em>{hasDiscount ? <del>₹{offer.regularPrice}</del> : null} ₹{offer.currentPrice}</em></span>
    </span>
    <span className="bundle-sticky-cta" aria-hidden="true">Get it now</span>
  </PurchaseButton>;
}
