import Image from "next/image";
import Link from "next/link";
import PurchaseButton from "./purchase-button";
import BookPurchase from "./book-purchase";
import ProductGallery from "./product-gallery";
import { GenBookOfferProvider } from "./gen-book-offer";
import RoadmapUpgrade from "./bundle/roadmap-upgrade";
import { ResourceFooter, ResourceHeader } from "./site-chrome";
import { products, type ProductKey } from "./product-catalog";

const customerNotes = [
  ["Arjun M.", "Finally, a structured approach to job hunting. The prompts saved me hours."],
  ["Ananya K.", "The resume prompts helped me communicate better."],
  ["Rohan D.", "I was applying randomly before. Now I actually have a system."],
] as const;

export default function ProductExperience({ productKey }: { productKey: ProductKey }) {
  const product = products[productKey];
  const related = products[product.related];
  const rating = productKey === "genBook" ? "4.5" : productKey === "jobBundle" ? "4.3" : null;
  const recommendations = (Object.keys(products) as ProductKey[]).filter((key) => key !== productKey).map((key) => products[key]);
  return <><div className="cp-product-frame"><ResourceHeader announcement={productKey === "genBook" ? "gen-ai" : "job-search"} /><main className="cp-product-page">
    <div className="cp-product-shell">
      <GenBookOfferProvider><section className="cp-product-card" aria-labelledby="cp-product-title">
        {rating ? <div className="cp-product-rating" aria-label={`${rating} out of 5 stars`}><span className={`cp-product-rating-stars cp-product-rating-stars--${productKey}`} aria-hidden="true">★★★★★</span><strong>{rating}/5</strong></div> : null}
        <header className="cp-product-heading">{productKey !== "genBook" ? <span className="cp-product-eyebrow">{product.eyebrow}</span> : null}<h1 id="cp-product-title">{product.title}</h1><p>{product.description}</p>{productKey !== "genBook" ? <div className="cp-product-chips">{product.chips.map((chip) => <span key={chip}>✦ {chip}</span>)}</div> : null}</header>
        <ProductGallery images={product.gallery} title={product.title} offerAware={productKey === "genBook"} />
        <div className="cp-product-purchase" id="cp-purchase">{productKey === "genBook" ? <BookPurchase /> : <><p className="cp-product-choice-label">Choose your {product.kind === "book" ? "option" : "format"}:</p><div className="cp-product-options"><Link href={product.kind === "book" ? product.href : related.href} aria-current={product.kind === "book" ? "page" : undefined}><span>Digital book</span><strong>₹{product.kind === "book" ? product.price : related.price}</strong></Link><Link href={product.kind === "bundle" ? product.href : related.href} aria-current={product.kind === "bundle" ? "page" : undefined}><span>Complete bundle</span><strong>₹{product.kind === "bundle" ? product.price : related.price}</strong></Link></div><div className="cp-product-price"><strong>₹{product.price}</strong><span>One-time digital purchase</span></div>{product.status === "available" ? <PurchaseButton className="cp-product-buy" label="Get instant access" placement={`${product.key}_product`} /> : <div className="cp-product-unavailable"><button type="button" disabled>Digital checkout coming soon</button><p>{product.key === "jobBook" ? "The book is available now inside the Job Search Bundle." : "We’ll open checkout when the final digital files are ready."}</p></div>}</>}
          <div className="cp-product-details">{product.details.map(([title, detail]) => <details key={title}><summary>{title}<span aria-hidden="true">+</span></summary><p>{detail}</p></details>)}</div>
        </div>
      </section></GenBookOfferProvider>

      <section className="cp-related" aria-labelledby="cp-related-title"><h2 id="cp-related-title">You may also like</h2><div className="cp-related-card"><div className="cp-related-art"><Image src={related.image} alt={related.title} fill sizes="(max-width: 700px) 35vw, 210px" /></div><div className="cp-related-copy"><span>{related.kind === "bundle" ? "COMPLETE BUNDLE" : "DIGITAL BOOK"}</span><h3>{related.title}</h3><p>{related.description}</p><strong>₹{related.price}</strong><Link href={related.href}>View {related.kind} <span aria-hidden="true">→</span></Link></div></div></section>
    </div>

    <section className="cp-story-banner"><div className="cp-story-banner-art"><Image src={product.image} alt="" fill sizes="100vw" /></div><div className="cp-story-banner-copy"><span>CAREERPILOT · LEARN / BUILD / GROW</span><h2>{product.storyTitle}</h2><p>{product.story}</p></div></section>

    <section className="cp-product-feature"><div className="cp-product-feature-copy"><span>{product.kind === "book" ? "INSIDE THE BOOK" : "INSIDE THE BUNDLE"}</span><h2>What you get.</h2><p>{product.description}</p><ul>{product.includes.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="cp-product-feature-art"><Image src={(productKey === "genBook" ? product.gallery[2] : product.gallery[1])?.src || product.image} alt={(productKey === "genBook" ? product.gallery[2] : product.gallery[1])?.alt || product.title} fill sizes="(max-width: 700px) 100vw, 50vw" /></div></section>

    <section className="cp-recommendations cp-product-shell" aria-labelledby="cp-recommendations-title"><h2 id="cp-recommendations-title">Explore more from CareerPilot</h2><div className="cp-recommendation-grid">{recommendations.map((item) => <Link key={item.key} href={item.href}><span className="cp-recommendation-art"><Image src={item.image} alt="" fill sizes="(max-width: 700px) 68vw, 30vw" /></span><strong>{item.title}</strong><small>₹{item.price} · {item.kind === "book" ? "Digital book" : "Digital bundle"}</small><em>View product →</em></Link>)}</div></section>

    {productKey === "jobBundle" || productKey === "jobBook" ? <section className="cp-product-reviews cp-product-shell" aria-labelledby="cp-reviews-title"><div className="cp-reviews-heading"><h2 id="cp-reviews-title">What CareerPilot customers say.</h2><p>Notes about using our job-search resources.</p></div><div className="cp-review-list">{customerNotes.map(([name, note]) => <blockquote key={name}><span aria-hidden="true">★★★★★</span><p>“{note}”</p><cite>{name} · Customer feedback</cite></blockquote>)}</div></section> : null}
    {productKey === "jobBundle" ? <div className="cp-roadmap"><RoadmapUpgrade /></div> : null}
  </main></div><ResourceFooter /></>;
}
