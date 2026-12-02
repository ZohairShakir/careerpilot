"use client";

import Image from "next/image";
import { getPlanner } from "../../lib/planners";
import CartCheckout from "./cart-checkout";
import type { OfferStatus } from "../../lib/offer-config";

export default function CartDrawer({ offer, plannerSlugs, onClose, onChange }: { offer: OfferStatus; plannerSlugs: string[]; onClose: () => void; onChange: (slugs: string[]) => void }) {
  const planners = plannerSlugs.map(getPlanner).filter((planner): planner is NonNullable<ReturnType<typeof getPlanner>> => Boolean(planner));
  const total = offer.currentPrice + planners.reduce((sum, planner) => sum + planner.price, 0);
  const count = 1 + planners.length;

  return <aside className="site-drawer cart-drawer" role="dialog" aria-modal="true" aria-label="Your CareerPilot cart">
    <header className="cart-drawer-header"><h2>Cart <span>{count}</span></h2><button type="button" aria-label="Close cart" onClick={onClose}>×</button></header>
    <section className="cart-drawer-gift" aria-label="Mysterious gift offer"><div className="cart-drawer-progress"><span /><i aria-hidden="true">✦</i></div><h3>Your mysterious gift is ready</h3><p>A little extra is waiting for your order.</p></section>
    <div className="cart-drawer-items">
      <article className="cart-drawer-item"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="CareerPilot AI Job Search Bundle" width={160} height={160} /><div><span className="cart-drawer-kicker">Digital bundle</span><h3>CareerPilot AI Job Search Bundle</h3><p>6 resources · Instant access</p><strong>₹{offer.currentPrice}</strong></div></article>
      {planners.map((planner) => <article className="cart-drawer-item" key={planner.slug}><Image src={planner.cover} alt="" width={160} height={160} /><div><span className="cart-drawer-kicker">Planner add-on</span><h3>{planner.title}</h3><p>{planner.description}</p><strong>₹{planner.price}</strong></div><button type="button" className="cart-drawer-remove" aria-label={`Remove ${planner.title}`} onClick={() => onChange(plannerSlugs.filter((slug) => slug !== planner.slug))}>⌫</button></article>)}
    </div>
    <section className="cart-drawer-extra"><p>A LITTLE EXTRA FOR YOUR ORDER</p><span>One-time digital delivery · no shipping required</span></section>
    <div className="cart-drawer-summary"><span>Subtotal</span><strong>₹{total}</strong></div>
    <CartCheckout placement="cart_drawer" plannerSlugs={planners.map((planner) => planner.slug)} totalPrice={total} />
  </aside>;
}
