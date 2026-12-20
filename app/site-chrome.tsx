"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useOffer } from "./offer-provider";
import CartDrawer from "./cart/cart-drawer";
import { getPlanner } from "../lib/planners";
import { CART_BUNDLE_STORAGE_KEY, CART_PLANNERS_STORAGE_KEY } from "../lib/cart-state";

export function Brand() {
  return <Link className="wordmark" href="/" aria-label="CareerPilot home"><span className="mark" aria-hidden="true">✦</span>careerpilot</Link>;
}

export function ResourceHeader({ variant = "default", announcement = "job-search" }: { variant?: "default" | "overlay"; announcement?: "job-search" | "gen-ai" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"learn" | "shop" | null>(null);
  const [drawer, setDrawer] = useState<"search" | "cart" | null>(null);
  const [plannerSlugs, setPlannerSlugs] = useState<string[]>([]);
  const [cartHasBundle, setCartHasBundle] = useState(false);
  const [query, setQuery] = useState("");
  const { offer } = useOffer();
  const closeMenu = () => setMenuOpen(false);
  const closeDrawer = () => setDrawer(null);
  function validPlannerSlugs(nextPlannerSlugs: string[]) {
    return [...new Set(nextPlannerSlugs.filter((slug) => Boolean(getPlanner(slug)) && (slug === "daily-job-search-planner" || slug === "14-day-job-search-sprint")))].slice(0, 2);
  }
  function openCart(nextPlannerSlugs?: string[]) {
    setCartHasBundle(true);
    window.localStorage.setItem(CART_BUNDLE_STORAGE_KEY, "1");
    if (nextPlannerSlugs) setPlannerSlugs(validPlannerSlugs(nextPlannerSlugs));
    setDrawer("cart");
  }
  function syncPlannerSlugs(nextPlannerSlugs: string[]) {
    const valid = validPlannerSlugs(nextPlannerSlugs);
    setCartHasBundle(true);
    window.localStorage.setItem(CART_BUNDLE_STORAGE_KEY, "1");
    setPlannerSlugs(valid);
    window.localStorage.setItem(CART_PLANNERS_STORAGE_KEY, JSON.stringify(valid));
    window.dispatchEvent(new CustomEvent("careerpilot:cart-planners-change", { detail: { plannerSlugs: valid } }));
  }
  function removeBundle() {
    setCartHasBundle(false);
    setPlannerSlugs([]);
    window.localStorage.setItem(CART_BUNDLE_STORAGE_KEY, "0");
    window.localStorage.setItem(CART_PLANNERS_STORAGE_KEY, "[]");
    window.dispatchEvent(new CustomEvent("careerpilot:cart-planners-change", { detail: { plannerSlugs: [] } }));
  }
  useEffect(() => {
    const stored = window.localStorage.getItem(CART_PLANNERS_STORAGE_KEY);
    if (stored) {
      try {
        const valid = validPlannerSlugs(JSON.parse(stored));
        setPlannerSlugs(valid);
        if (valid.length) setCartHasBundle(true);
      } catch { window.localStorage.removeItem(CART_PLANNERS_STORAGE_KEY); }
    }
    if (window.localStorage.getItem(CART_BUNDLE_STORAGE_KEY) === "1") setCartHasBundle(true);
    const onCartOpen = (event: Event) => {
      const plannerSlugs = (event as CustomEvent<{ plannerSlugs?: string[] }>).detail?.plannerSlugs;
      openCart(Array.isArray(plannerSlugs) ? plannerSlugs : undefined);
    };
    const onPlannerChange = (event: Event) => {
      const plannerSlugs = (event as CustomEvent<{ plannerSlugs?: string[] }>).detail?.plannerSlugs;
      if (Array.isArray(plannerSlugs)) { const valid = validPlannerSlugs(plannerSlugs); if (valid.length) { setCartHasBundle(true); window.localStorage.setItem(CART_BUNDLE_STORAGE_KEY, "1"); } setPlannerSlugs(valid); window.localStorage.setItem(CART_PLANNERS_STORAGE_KEY, JSON.stringify(valid)); }
    };
    window.addEventListener("careerpilot:open-cart", onCartOpen);
    window.addEventListener("careerpilot:cart-planners-change", onPlannerChange);
    return () => { window.removeEventListener("careerpilot:open-cart", onCartOpen); window.removeEventListener("careerpilot:cart-planners-change", onPlannerChange); };
  }, []);
  const searchItems = [
    { title: "CareerPilot Bundle", description: "Six connected job-search resources", href: "/bundles/job-search" },
    { title: "AI Job Search Blueprint", description: "Standalone ₹100 digital book", href: "/books/ai-job-search-blueprint" },
    { title: "Beyond the Prompt", description: "Generative AI digital book", href: "/books/beyond-the-prompt" },
    { title: "Gen AI Bundle", description: "Book and learning resources", href: "/bundle/gen-ai" },
    { title: "Career planners", description: "Five focused printable planners", href: "/planners" },
    { title: "Resume Match Checker", description: "Compare your resume with a role", href: "/job-fit-check" },
    { title: "Job-search guides", description: "Practical career guidance", href: "/blog" },
    { title: "Free AI prompts", description: "Start with ten useful prompts", href: "/free-ai-job-search-prompts" },
  ].filter((item) => item.title.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase()));
  const cartCount = cartHasBundle ? 1 + plannerSlugs.length : 0;
  const announcementCopy = announcement === "gen-ai" ? "Beyond the Prompt · Gen AI book ₹299 · Both books ₹349" : `CareerPilot AI Job Search Bundle — ₹${offer.currentPrice} one-time`;
  return (
    <>
      {variant === "default" ? <div className="announcement-bar" role="status" aria-label={announcementCopy}>
        <div className="announcement-bar-track">
          <span aria-hidden="true">✦</span><span className="announcement-bar-copy">{announcementCopy}</span>
          <span aria-hidden="true">✦</span><span className="announcement-bar-copy" aria-hidden="true">{announcementCopy}</span>
        </div>
      </div> : null}
      <header className={`nav shell resource-nav ${variant === "overlay" ? "resource-nav--overlay" : ""}`}>
        <Brand />
        <nav className="site-nav-links" aria-label="Primary navigation">
          <Link href="/job-fit-check">Free tool</Link>
          <div className={`nav-explore ${openMenu === "shop" ? "is-open" : ""}`} onMouseEnter={() => setOpenMenu("shop")} onMouseLeave={() => setOpenMenu(null)}><button type="button" aria-expanded={openMenu === "shop"} onClick={() => setOpenMenu((menu) => menu === "shop" ? null : "shop")}>Products <ChevronIcon /></button><div className="nav-dropdown nav-products-menu"><Link href="/bundles/job-search" onClick={() => setOpenMenu(null)}><b>AI Job Search Bundle</b><small>Six connected resources · ₹149</small></Link><Link href="/books/ai-job-search-blueprint" onClick={() => setOpenMenu(null)}><b>AI Job Search Blueprint</b><small>Digital book · ₹100</small></Link><Link href="/bundle/gen-ai" onClick={() => setOpenMenu(null)}><b>Gen AI Bundle</b><small>Coming soon · ₹399</small></Link><Link href="/books/beyond-the-prompt" onClick={() => setOpenMenu(null)}><b>Beyond the Prompt</b><small>Digital book · ₹299</small></Link><Link href="/planners" onClick={() => setOpenMenu(null)}><b>Career planners</b><small>Focused tools for your daily search</small></Link><Link href="/bundles/job-search#personalised-roadmap" onClick={() => setOpenMenu(null)}><b>Personalised Roadmap</b><small>A plan built around you</small></Link></div></div>
          <div className={`nav-explore ${openMenu === "learn" ? "is-open" : ""}`} onMouseEnter={() => setOpenMenu("learn")} onMouseLeave={() => setOpenMenu(null)}><button type="button" aria-expanded={openMenu === "learn"} onClick={() => setOpenMenu((menu) => menu === "learn" ? null : "learn")}>Learn <ChevronIcon /></button><div className="nav-dropdown nav-learning-menu"><Link href="/blog" onClick={() => setOpenMenu(null)}><b>Guides</b><small>Practical job-search advice</small></Link><Link href="/free-ai-job-search-prompts" onClick={() => setOpenMenu(null)}><b>Free AI prompts</b><small>Build momentum today</small></Link></div></div>
          <Link href="/about">About</Link>
        </nav>
        <div className="nav-actions"><Link className="nav-start-link" href="/job-fit-check">Start free <span aria-hidden="true">↗</span></Link><button type="button" className="nav-icon-button" aria-label="Search CareerPilot" onClick={() => setDrawer("search")}><SearchIcon /></button><button type="button" className="nav-icon-button nav-cart-button" aria-label={`Open cart${cartCount ? ` (${cartCount} items)` : ""}`} onClick={() => setDrawer("cart")}><BagIcon />{cartCount ? <span className="nav-cart-badge" aria-hidden="true">{cartCount}</span> : null}</button></div>
        <button className="nav-mobile-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="site-mobile-menu" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        {menuOpen ? <div className="nav-mobile-panel" id="site-mobile-menu"><nav aria-label="Mobile navigation"><Link href="/" onClick={closeMenu}>Home</Link><Link href="/job-fit-check" onClick={closeMenu}>Free Resume Match</Link><Link href="/bundles/job-search" onClick={closeMenu}>Job Search Bundle</Link><Link href="/books/ai-job-search-blueprint" onClick={closeMenu}>AI Job Search Blueprint</Link><Link href="/bundle/gen-ai" onClick={closeMenu}>Gen AI Bundle</Link><Link href="/books/beyond-the-prompt" onClick={closeMenu}>Beyond the Prompt</Link><Link href="/planners" onClick={closeMenu}>Planners</Link><Link href="/bundles/job-search#personalised-roadmap" onClick={closeMenu}>Personalised Roadmap</Link><Link href="/blog" onClick={closeMenu}>Guides</Link><Link href="/free-ai-job-search-prompts" onClick={closeMenu}>Free prompts</Link><Link href="/about" onClick={closeMenu}>About</Link><Link className="buy-button" href="/job-fit-check" onClick={closeMenu}>Start free</Link></nav></div> : null}
      </header>
      {drawer ? <div className="site-drawer-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeDrawer()}>{drawer === "search" ? <aside className="site-drawer" role="dialog" aria-modal="true" aria-label="Search CareerPilot"><header><h2>Search CareerPilot</h2><button type="button" aria-label="Close" onClick={closeDrawer}>×</button></header><div className="search-drawer"><label><SearchIcon /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search resources" /></label><p>Popular</p><div>{searchItems.map((item) => <Link key={item.href} href={item.href} onClick={closeDrawer}><b>{item.title}</b><span>{item.description}</span></Link>)}</div></div></aside> : <CartDrawer offer={offer} hasBundle={cartHasBundle} plannerSlugs={plannerSlugs} onClose={closeDrawer} onRemoveBundle={removeBundle} onChange={syncPlannerSlugs} />}</div> : null}
    </>
  );
}

function SearchIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 4.1 4.1" /></svg>; }
function BagIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11h-11z" /><path d="M9 9V6.7a3 3 0 0 1 6 0V9" /></svg>; }
function ChevronIcon() { return <svg className="nav-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 5.5 5 5 5-5" /></svg>; }

export function ResourceFooter() {
  return (
    <footer className="site-footer"><div className="footer shell">
        <div className="footer-brand"><Brand /><p>For every next step in your career.</p><small>© {new Date().getFullYear()} CareerPilot</small></div>
        <div className="footer-links">
          <section><h2>Start here</h2><Link href="/job-fit-check">Free Resume Match</Link><Link href="/free-ai-job-search-prompts">Free AI prompts</Link><Link href="/blog">Job-search guides</Link></section>
          <section><h2>Products</h2><Link href="/bundles/job-search">AI Job Search Bundle</Link><Link href="/books/ai-job-search-blueprint">AI Job Search Blueprint</Link><Link href="/bundle/gen-ai">Gen AI Bundle</Link><Link href="/books/beyond-the-prompt">Beyond the Prompt</Link><Link href="/planners">Career planners</Link><Link href="/bundles/job-search#personalised-roadmap">Personalised Roadmap</Link></section>
          <section><h2>CareerPilot</h2><Link href="/about">Our story</Link><Link href="/contact">Contact us</Link><Link href="/digital-delivery">Digital delivery</Link><Link href="/refund-policy">Refund policy</Link></section>
          <section><h2>Legal</h2><Link href="/privacy">Privacy</Link><Link href="/terms">Terms of use</Link><a href="mailto:getcareerpilot@gmail.com">getcareerpilot@gmail.com</a></section>
        </div>
    </div></footer>
  );
}
