import type { Metadata } from "next";
import ProductExperience from "../../product-experience";

export const metadata: Metadata = {
  title: "Gen AI Bundle",
  description: "Explore CareerPilot's upcoming Gen AI bundle, featuring Beyond the Prompt and additional learning resources.",
  alternates: { canonical: "/bundle/gen-ai" },
  openGraph: { title: "CareerPilot Gen AI Bundle", url: "/bundle/gen-ai", images: ["/assets/beyond-the-prompt-front-mockup.png"] },
};
export default function GenAiBundlePage() { return <ProductExperience productKey="genBundle" />; }
