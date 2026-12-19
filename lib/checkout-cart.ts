import { products, type ProductId } from "./downloads";
import { getPlanner } from "./planners";
import { GIFT_UNLOCK_PRICE } from "./cart-state";

export type CheckoutItem = {
  kind: "bundle" | "book" | "planner" | "gift";
  slug?: string;
  title: string;
  price: number;
  downloadProduct: ProductId;
};

export const bundleDownloadProducts: ProductId[] = ["bundle", "blueprint", "quickStart", "implementationPlan", "resume", "checklist", "tracker"];

const plannerProductBySlug: Record<string, ProductId> = {
  "daily-job-search-planner": "dailyJobSearchPlanner",
  "14-day-job-search-sprint": "14DayJobSearchSprint",
};

export function normalizePlannerSlugs(input: unknown): string[] {
  const values = Array.isArray(input) ? input : typeof input === "string" ? input.split(",") : [];
  return [...new Set(values.filter((value): value is string => typeof value === "string" && Boolean(getPlanner(value)) && Boolean(plannerProductBySlug[value])))].slice(0, 2);
}

export function buildCheckoutItems(bundlePrice: number, plannerSlugs: string[] = []): CheckoutItem[] {
  const items: CheckoutItem[] = [{ kind: "bundle", title: "CareerPilot AI Job Search Bundle", price: bundlePrice, downloadProduct: "bundle" }];
  for (const slug of normalizePlannerSlugs(plannerSlugs)) {
    const planner = getPlanner(slug);
    const downloadProduct = plannerProductBySlug[slug];
    if (planner && downloadProduct) items.push({ kind: "planner", slug, title: planner.title, price: planner.price, downloadProduct });
  }
  if (items.reduce((total, item) => total + item.price, 0) >= GIFT_UNLOCK_PRICE) {
    items.push({ kind: "gift", title: "Interview Preparation Planner", price: 0, downloadProduct: "interviewPreparationPlanner" });
  }
  return items;
}

export function downloadProductsForItems(items: CheckoutItem[]): ProductId[] {
  return [...new Set(items.map((item) => item.downloadProduct).filter((product): product is ProductId => Boolean(products[product])))];
}

export function parseCheckoutItems(value: unknown): CheckoutItem[] | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return null;
    const items = parsed.filter((item): item is CheckoutItem => Boolean(item && typeof item === "object" && "kind" in item && "title" in item && "price" in item && "downloadProduct" in item));
    return items.length ? items : null;
  } catch { return null; }
}
