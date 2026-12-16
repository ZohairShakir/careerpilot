import type { Metadata } from "next";
import ProductExperience from "../../product-experience";

export const metadata: Metadata = {
  title: "AI Job Search Bundle",
  description: "Six connected CareerPilot resources to choose roles, tailor applications, and run a clearer 30-day job search.",
  alternates: { canonical: "/bundles/job-search" },
  openGraph: { title: "CareerPilot AI Job Search Bundle", url: "/bundles/job-search", images: ["/assets/ai-job-search-blueprint-promo.webp"] },
};
export default function JobSearchBundlePage() { return <ProductExperience productKey="jobBundle" />; }
