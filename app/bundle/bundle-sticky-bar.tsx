"use client";

import PurchaseButton from "../purchase-button";
import { useOffer } from "../offer-provider";
import Image from "next/image";

export default function BundleStickyBar() {
  const { offer } = useOffer();
  return <PurchaseButton className="bundle-sticky-bar" ariaLabel="Get the CareerPilot system" placement="bundle_sticky_bar">
    <span className="bundle-sticky-product">
      <Image src="/assets/career-pilot-six-resource-bundle.png" alt="" width={1536} height={1024} sizes="56px" />
      <span><strong>CareerPilot system</strong><small>6 digital resources</small><em><del>₹{offer.regularPrice}</del> ₹{offer.currentPrice}</em></span>
    </span>
    <span className="bundle-sticky-cta" aria-hidden="true">Get it now</span>
  </PurchaseButton>;
}
