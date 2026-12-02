"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Planner } from "../../lib/planners";
import { CART_PLANNERS_STORAGE_KEY } from "../../lib/cart-state";

export default function BundlePlannerUpsell({ planners }: { planners: Planner[] }) {
  const [added, setAdded] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = window.localStorage.getItem(CART_PLANNERS_STORAGE_KEY);
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? [...new Set(parsed.filter((slug): slug is string => typeof slug === "string" && planners.some((planner) => planner.slug === slug)))].slice(0, 2) : [];
    } catch { return []; }
  });

  useEffect(() => {
    const onPlannerChange = (event: Event) => {
      const next = (event as CustomEvent<{ plannerSlugs?: string[] }>).detail?.plannerSlugs;
      if (Array.isArray(next)) setAdded(next);
    };
    window.addEventListener("careerpilot:cart-planners-change", onPlannerChange);
    return () => window.removeEventListener("careerpilot:cart-planners-change", onPlannerChange);
  }, []);

  function quickAdd(slug: string) {
    const next = added.includes(slug) ? added.filter((item) => item !== slug) : [...added, slug];
    setAdded(next);
    window.localStorage.setItem(CART_PLANNERS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("careerpilot:cart-planners-change", { detail: { plannerSlugs: next } }));
  }

  return <div className="bundle-planner-rail">{planners.map((planner) => {
    const isAdded = added.includes(planner.slug);
    return <article className={`bundle-planner-card${isAdded ? " is-added" : ""}`} key={planner.slug}>
      <span className="bundle-planner-image"><Image src={planner.cover} alt="" fill sizes="132px" /></span>
      <span className="bundle-planner-copy"><h3>{planner.title}</h3><p>{planner.description}</p><small>₹{planner.price} · One-time add-on</small></span>
      <button type="button" className="bundle-planner-add" aria-label={`${isAdded ? "Remove" : "Add"} ${planner.title} ${isAdded ? "from" : "to"} cart`} aria-pressed={isAdded} onClick={() => quickAdd(planner.slug)}>{isAdded ? "✓" : "+"}</button>
    </article>;
  })}</div>;
}
