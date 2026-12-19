import type { Metadata } from "next";
import ProductExperience from "../../product-experience";

export const metadata: Metadata = {
  title: "Beyond the Prompt",
  description: "Explore Beyond the Prompt, CareerPilot's ₹299 practical digital guide to understanding, using, and building with Generative AI.",
  alternates: { canonical: "/books/beyond-the-prompt" },
  openGraph: { title: "Beyond the Prompt", url: "/books/beyond-the-prompt", images: ["/assets/beyond-the-prompt-full-cover-no-isbn.png"] },
};
export default function BeyondThePromptBookPage() { return <ProductExperience productKey="genBook" />; }
