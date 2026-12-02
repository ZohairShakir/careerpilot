"use client";

import Image from "next/image";
import { useState } from "react";
import { getPlanner, planners as allPlanners } from "../../lib/planners";
import CartCheckout from "./cart-checkout";
import type { OfferStatus } from "../../lib/offer-config";

export default function CartDrawer({ offer, plannerSlugs, onClose, onChange }: { offer: OfferStatus; plannerSlugs: string[]; onClose: () => void; onChange: (slugs: string[]) => void }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const planners = plannerSlugs.map(getPlanner).filter((planner): planner is NonNullable<ReturnType<typeof getPlanner>> => Boolean(planner));
  const total = offer.currentPrice + planners.reduce((sum, planner) => sum + planner.price, 0);
  const count = 1 + planners.length;
  const giftUnlockPrice = 89;
  const giftUnlocked = total >= giftUnlockPrice;
  const giftRemaining = Math.max(0, giftUnlockPrice - total);
  const giftProgress = Math.min(100, Math.round((total / giftUnlockPrice) * 100));
  const upsells = allPlanners.slice(0, 2).filter((planner) => !plannerSlugs.includes(planner.slug));

  return <aside className="site-drawer cart-drawer" role="dialog" aria-modal="true" aria-label="Your CareerPilot cart">
    <header className="cart-drawer-header"><h2>Cart <span>{count}</span></h2><button type="button" aria-label="Close cart" onClick={onClose}>×</button></header>
    <section className={`cart-drawer-gift${giftUnlocked ? " is-unlocked" : ""}`} aria-label="Mysterious gift offer"><Image className="cart-drawer-gift-art" src="/assets/mystery-gift-bag.png" alt="Mystery gift bag" width={92} height={92} /><div className="cart-drawer-gift-copy"><h3>{giftUnlocked ? "Mysterious gift unlocked" : `Add ₹${giftRemaining} more to unlock your mysterious gift`}</h3><p>{giftUnlocked ? "Your little extra is ready with this order." : "Unlocks when your cart reaches ₹89."}</p><div className="cart-drawer-gift-progress" aria-hidden="true"><span style={{ width: `${giftProgress}%` }} /></div></div></section>
    <div className="cart-drawer-items">
      <article className="cart-drawer-item"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="CareerPilot AI Job Search Bundle" width={160} height={160} /><div><span className="cart-drawer-kicker">Digital bundle</span><h3>CareerPilot AI Job Search Bundle</h3><p>6 resources · Instant access</p><strong>₹{offer.currentPrice}</strong></div></article>
      {planners.map((planner) => <article className="cart-drawer-item" key={planner.slug}><Image src={planner.cover} alt="" width={160} height={160} /><div><span className="cart-drawer-kicker">Planner add-on</span><h3>{planner.title}</h3><p>{planner.description}</p><strong>₹{planner.price}</strong></div><button type="button" className="cart-drawer-remove" aria-label={`Remove ${planner.title}`} onClick={() => onChange(plannerSlugs.filter((slug) => slug !== planner.slug))}>⌫</button></article>)}
    </div>
    <div className="cart-drawer-bottom">
      {upsells.length ? <section className="cart-drawer-upsell" aria-label="Recommended planner add-ons"><header><strong>Exclusive add-ons</strong><span>Digital delivery</span></header>{upsells.map((planner) => <article key={planner.slug}><Image src={planner.cover} alt="" width={72} height={72} /><div><h3>{planner.title}</h3><p>One-time planner add-on</p><strong>₹{planner.price}</strong></div><button type="button" aria-label={`Add ${planner.title} to cart`} onClick={() => onChange([...plannerSlugs, planner.slug])}>+</button></article>)}</section> : null}
      <div className="cart-drawer-summary"><span>Subtotal</span><strong>₹{total}</strong></div>
      <button type="button" className="cart-drawer-checkout-cta" onClick={() => setCheckoutOpen(true)}>Proceed to checkout <span>₹{total} →</span></button>
      <p className="cart-drawer-note">Secure Razorpay payment · Instant digital delivery</p>
    </div>
    {checkoutOpen ? <div className="cart-checkout-popover" role="dialog" aria-modal="true" aria-label="Checkout details" onMouseDown={(event) => event.target === event.currentTarget && setCheckoutOpen(false)}><div className="cart-checkout-popover-panel"><header><div><span className="cart-drawer-kicker">Almost there</span><h2>Where should we send your files?</h2></div><button type="button" aria-label="Close checkout" onClick={() => setCheckoutOpen(false)}>×</button></header><CartCheckout placement="cart_drawer" plannerSlugs={planners.map((planner) => planner.slug)} totalPrice={total} /></div></div> : null}
  </aside>;
}
