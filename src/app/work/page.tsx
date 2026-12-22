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
      <section className="p-wrap work-gallery" aria-labelledby="selected-work">
        <div className="work-intro">
          <div>
            <p className="p-kicker">01 / Portfolio</p>
            <h1 id="selected-work">Selected <span>work.</span><sup aria-label={`${projects.length} projects`}>({String(projects.length).padStart(2, "0")})</sup></h1>
          </div>
          <p>Explore our websites, digital platforms and films. Open a project to see what we made and how it works.</p>
        </div>
        <div className="p-grid">
          {projects.map((p, index) => (
            <article key={p.slug} className="p-card">
              <Link href={`/work/${p.slug}`} className="p-card-link" aria-label={`Read case study: ${p.name}`}>
                <PortfolioProof project={p} eager={index < 2} />
                <div className="work-caption">
                  <div>
                    <p className="p-kicker">{String(index + 1).padStart(2, "0")} / {p.kind}</p>
                    <h2>{p.name}</h2>
                    <p>{p.headline}</p>
                  </div>
                  <span aria-hidden="true">↗</span>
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
