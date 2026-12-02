"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Planner } from "../../lib/planners";

export default function BundlePlannerUpsell({ planners }: { planners: Planner[] }) {
  const [added, setAdded] = useState<string[]>([]);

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
