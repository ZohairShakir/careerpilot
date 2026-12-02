"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Planner } from "../../lib/planners";

export default function BundlePlannerUpsell({ planners }: { planners: Planner[] }) {
  const router = useRouter();
  const [added, setAdded] = useState<string[]>([]);

  function quickAdd(slug: string) {
    const next = added.includes(slug) ? added.filter((item) => item !== slug) : [...added, slug];
    setAdded(next);
    if (next.length) router.push(`/cart?placement=bundle_upsell&upsell=${encodeURIComponent(next.join(","))}`);
  }

  return <div className="bundle-planner-rail">{planners.map((planner) => {
    const isAdded = added.includes(planner.slug);
    return <article className={`bundle-planner-card${isAdded ? " is-added" : ""}`} key={planner.slug}>
      <span className="bundle-planner-image"><Image src={planner.cover} alt="" fill sizes="132px" /></span>
      <span className="bundle-planner-copy"><h3>{planner.title}</h3><small>₹{planner.price}</small></span>
      <button type="button" className="bundle-planner-add" aria-label={`${isAdded ? "Remove" : "Add"} ${planner.title} ${isAdded ? "from" : "to"} cart`} aria-pressed={isAdded} onClick={() => quickAdd(planner.slug)}>{isAdded ? "✓" : "+"}</button>
    </article>;
  })}</div>;
}
