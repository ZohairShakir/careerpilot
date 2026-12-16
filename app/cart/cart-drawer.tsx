"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPlanner, planners as allPlanners } from "../../lib/planners";
import CartCheckout from "./cart-checkout";
import type { OfferStatus } from "../../lib/offer-config";
import { GIFT_UNLOCK_PRICE } from "../../lib/cart-state";

export default function CartDrawer({ offer, hasBundle, plannerSlugs, onClose, onRemoveBundle, onChange }: { offer: OfferStatus; hasBundle: boolean; plannerSlugs: string[]; onClose: () => void; onRemoveBundle: () => void; onChange: (slugs: string[]) => void }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [wheelRevealed, setWheelRevealed] = useState(false);
  const planners = plannerSlugs.map(getPlanner).filter((planner): planner is NonNullable<ReturnType<typeof getPlanner>> => Boolean(planner));
  const total = hasBundle ? offer.currentPrice + planners.reduce((sum, planner) => sum + planner.price, 0) : 0;
  const count = hasBundle ? 1 + planners.length : 0;
  const giftUnlocked = hasBundle && total >= GIFT_UNLOCK_PRICE;
  const giftRemaining = Math.max(0, GIFT_UNLOCK_PRICE - total);
  const giftProgress = Math.min(100, Math.round((total / GIFT_UNLOCK_PRICE) * 100));
  const upsells = allPlanners.slice(0, 2).filter((planner) => !plannerSlugs.includes(planner.slug));
  const mysteryPlanner = getPlanner("interview-preparation-planner")!;

  useEffect(() => {
    if (window.sessionStorage.getItem("careerpilot-mystery-gift-revealed") === "1") setWheelRevealed(true);
  }, []);
  return <aside className="site-drawer cart-drawer" role="dialog" aria-modal="true" aria-label="Your CareerPilot cart">
    <header className="cart-drawer-header"><h2>Cart <span>{count}</span></h2><button type="button" aria-label="Close cart" onClick={onClose}>×</button></header>
    {hasBundle ? <button type="button" className={`cart-drawer-gift${giftUnlocked ? " is-unlocked" : ""}`} aria-label={giftUnlocked ? "Reveal your mystery gift" : `Add ₹${giftRemaining} more to unlock your mysterious gift`} disabled={!giftUnlocked} onClick={() => { setWheelOpen(true); setWheelRevealed(true); window.sessionStorage.setItem("careerpilot-mystery-gift-revealed", "1"); }}><Image className="cart-drawer-gift-art" src="/assets/mystery-gift-bag.png" alt="Mystery gift bag" width={92} height={92} /><div className="cart-drawer-gift-copy"><h3>{giftUnlocked ? "Wow — you unlocked a mysterious gift" : `Add ₹${giftRemaining} more to unlock your mysterious gift`}</h3><p>{giftUnlocked ? "Tap to reveal your gift" : `Unlocks when your cart reaches ₹${GIFT_UNLOCK_PRICE}.`}</p><div className="cart-drawer-gift-progress" aria-hidden="true"><span style={{ width: `${giftProgress}%` }} /></div></div>{giftUnlocked ? <Image className="cart-gift-mini-thumbnail" src={mysteryPlanner.cover} alt="Interview Preparation Planner" width={64} height={64} /> : null}</button> : null}
    <div className="cart-drawer-items">
      {hasBundle ? <><article className="cart-drawer-item"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="CareerPilot AI Job Search Bundle" width={160} height={160} /><div><span className="cart-drawer-kicker">Digital bundle</span><h3>CareerPilot AI Job Search Bundle</h3><p>6 resources · Instant access</p><strong>₹{offer.currentPrice}</strong></div><button type="button" className="cart-drawer-remove" aria-label="Remove CareerPilot AI Job Search Bundle and its planner add-ons" onClick={onRemoveBundle}>Remove</button></article>
      {planners.map((planner) => <article className="cart-drawer-item" key={planner.slug}><Image src={planner.cover} alt="" width={160} height={160} /><div><span className="cart-drawer-kicker">Planner add-on</span><h3>{planner.title}</h3><p>{planner.description}</p><strong>₹{planner.price}</strong></div><button type="button" className="cart-drawer-remove" aria-label={`Remove ${planner.title}`} onClick={() => onChange(plannerSlugs.filter((slug) => slug !== planner.slug))}>Remove</button></article>)}</> : <div className="cart-drawer-empty"><h3>Your cart is empty</h3><p>Choose a product to get started.</p><Link href="/bundles/job-search" onClick={onClose}>Explore the job-search bundle <span aria-hidden="true">↗</span></Link></div>}
    </div>
    {hasBundle ? <div className="cart-drawer-bottom">
      {upsells.length ? <section className="cart-drawer-upsell" aria-label="Recommended planner add-ons"><header><strong>Exclusive add-ons</strong><span>Digital delivery</span></header>{upsells.map((planner) => <article key={planner.slug}><Image src={planner.cover} alt="" width={72} height={72} /><div><h3>{planner.title}</h3><p>One-time planner add-on</p><strong>₹{planner.price}</strong></div><button type="button" aria-label={`Add ${planner.title} to cart`} onClick={() => onChange([...plannerSlugs, planner.slug])}>+</button></article>)}</section> : null}
      <div className="cart-drawer-summary"><span>Subtotal</span><strong>₹{total}</strong></div>
      <button type="button" className="cart-drawer-checkout-cta" onClick={() => setCheckoutOpen(true)}>Proceed to checkout <span>₹{total} →</span></button>
      <p className="cart-drawer-note">Secure Razorpay payment · Instant digital delivery</p>
    </div> : null}
    {wheelOpen ? <div className="cart-wheel-modal" role="dialog" aria-modal="true" aria-label="Mystery gift reveal" onMouseDown={(event) => event.target === event.currentTarget && setWheelOpen(false)}><div className="cart-wheel-modal-panel"><header><div><span className="cart-drawer-kicker">Mysterious gift</span><h2>Your mystery gift is here</h2></div><button type="button" aria-label="Close gift reveal" onClick={() => setWheelOpen(false)}>×</button></header><p className="cart-wheel-intro">You unlocked a reserved gift with this order.</p><div className={`cart-gift-reveal${wheelRevealed ? " is-revealed" : ""}`}><div className="cart-gift-reveal-image"><Image src={mysteryPlanner.cover} alt="Interview Preparation Planner" width={220} height={220} /></div><div><span className="cart-gift-reveal-kicker">Your gift</span><strong>Interview Preparation Planner</strong><p>Prepare stronger answers, stories and follow-ups for your next interview.</p></div></div><button type="button" className="cart-wheel-claim" onClick={() => { setWheelOpen(false); setCheckoutOpen(true); }}>Claim your free planner <span>Continue to checkout →</span></button><small className="cart-wheel-note">Your gift is fixed to this order and cannot be rerolled.</small></div></div> : null}
    {checkoutOpen ? <div className="cart-checkout-popover" role="dialog" aria-modal="true" aria-label="Checkout details" onMouseDown={(event) => event.target === event.currentTarget && setCheckoutOpen(false)}><div className="cart-checkout-popover-panel"><header><div><span className="cart-drawer-kicker">Almost there</span><h2>Where should we send your files?</h2></div><button type="button" aria-label="Close checkout" onClick={() => setCheckoutOpen(false)}>×</button></header><CartCheckout placement="cart_drawer" plannerSlugs={planners.map((planner) => planner.slug)} totalPrice={total} /></div></div> : null}
  </aside>;
}
