import type { Metadata } from "next";
import ProductExperience from "../../product-experience";

export const metadata: Metadata = {
  title: "The AI Job Search Blueprint",
  description: "Explore the ₹100 AI Job Search Blueprint digital book: 67 pages and 50 practical prompts for a clearer search.",
  alternates: { canonical: "/books/ai-job-search-blueprint" },
  openGraph: { title: "The AI Job Search Blueprint", url: "/books/ai-job-search-blueprint", images: ["/assets/ai-job-search-blueprint-orange.webp"] },
};
export default function JobSearchBookPage() { return <ProductExperience productKey="jobBook" />; }
