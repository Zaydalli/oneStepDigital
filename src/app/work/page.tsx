import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PortfolioProof from "@/components/PortfolioProof";
import { projects, siteUrl } from "@/lib/portfolio";

const title = "Selected Work | Web, Creative & AI Solutions | OneStep Digital";
const description = "Explore selected OneStep Digital work in web development, education technology, hospitality interfaces and Somali visual storytelling.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${siteUrl}/work` },
  openGraph: { title, description, url: `${siteUrl}/work`, siteName: "OneStep Digital", type: "website", images: ["/media/work/onestep.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/media/work/onestep.jpg"] },
};

export default function WorkPage() {
  const listing = {
    "@context": "https://schema.org", "@type": "ItemList", name: "OneStep Digital selected work",
    itemListElement: projects.map((p, index) => ({
      "@type": "ListItem", position: index + 1, name: p.name, url: `${siteUrl}/work/${p.slug}`,
    })),
  };
  return (
    <main>
      <JsonLd data={listing} />
      <section className="p-hero">
        <div className="p-wrap p-hero-grid">
          <div>
            <p className="p-kicker">OneStep Digital · International portfolio</p>
            <h1>Digital work, <span>built to be experienced.</span></h1>
            <p className="p-hero-lede">Web development, creative production and practical digital solutions for businesses and agencies.</p>
          </div>
          <aside className="p-hero-aside">
            <small>Selected projects</small>
            <strong>{String(projects.length).padStart(2, "0")}</strong>
            <p>Mogadishu, Somalia<br />Remote digital services</p>
          </aside>
        </div>
      </section>
      <section aria-labelledby="selected-work" className="p-wrap p-section">
        <div className="p-section-head">
          <div><p className="p-kicker">01 / Portfolio</p><h2 id="selected-work">Selected work.</h2></div>
          <p>Explore the actual interfaces, deliverables and published work behind each project.</p>
        </div>
        <div className="p-grid">
          {projects.map((p, index) => (
            <article key={p.slug} className="p-card">
              <Link href={`/work/${p.slug}`} className="p-card-link" aria-label={`Read case study: ${p.name}`}>
                <PortfolioProof project={p} eager={index < 2} />
                <div className="p-cover-body">
                  <div className="p-card-meta"><span className="p-card-index">{String(index + 1).padStart(2, "0")} / {p.category}</span><span className="p-card-kind">{p.kind}</span></div>
                  <h2>{p.name}</h2>
                  <h3>{p.headline}</h3>
                  <p className="p-card-desc">{p.intro}</p>
                  <div className="p-card-bottom">
                    <div className="p-tags">{p.tags.slice(0,3).map(tag => <span key={tag}>{tag}</span>)}</div>
                    <span className="p-card-arrow" aria-hidden="true">View case <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="p-offer">
        <div className="p-wrap p-offer-inner">
          <div><p className="p-kicker">02 / Capabilities</p><h2 className="p-heading">What we can build together.</h2><p className="p-lede">We agree the scope, review milestones and handover before starting.</p></div>
          <div className="p-capabilities">
            {["Landing pages & websites", "Web applications & digital platforms", "AI chatbots & automation", "Video editing & AI-assisted production", "Branding & digital marketing"].map((label,i) => <div className="p-capability" key={label}><span>{String(i+1).padStart(2,"0")}</span><strong>{label}</strong></div>)}
          </div>
        </div>
      </section>
    </main>
  );
}
