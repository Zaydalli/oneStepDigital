import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PortfolioProof from "@/components/PortfolioProof";
import { organization, projects, siteUrl } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) return {};
  const title = `${project.name}: ${project.headline} | OneStep Digital`;
  const url = `${siteUrl}/work/${slug}`;
  return {
    title, description: project.intro, alternates: { canonical: url },
    openGraph: { title, description: project.intro, url, siteName: "OneStep Digital", type: "website", images: [project.cover] },
    twitter: { card: "summary_large_image", title, description: project.intro, images: [project.cover] },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) notFound();
  const url = `${siteUrl}/work/${slug}`;
  const schema = {
    "@context": "https://schema.org", "@type": "CreativeWork",
    "@id": url, url, name: `${project.name}: ${project.headline}`,
    description: project.intro, image: `${siteUrl}${project.cover}`,
    ...(project.kind === "Supplied identity sample" || project.kind === "Supplied design sample" ? {} : { creator: { "@id": organization["@id"], "@type": "Organization", name: organization.name, url: siteUrl } }),
    inLanguage: "en", keywords: project.tags.join(", "),
  };
  const breadcrumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Our work", item: `${siteUrl}/work` },
      { "@type": "ListItem", position: 3, name: project.name, item: url },
    ],
  };
  return (
    <main>
      <JsonLd data={schema} />
      <JsonLd data={breadcrumbs} />
      <section className="p-case-top">
        <div className="p-wrap">
          <nav aria-label="Breadcrumb" className="p-crumbs"><Link href="/work" aria-label="All work">Selected work</Link><span aria-hidden="true">/</span><span aria-current="page">{project.name}</span></nav>
          <div className="p-case-grid">
            <div className="p-case-title">
              <p className="p-kicker">{project.category}</p>
              <h1>{project.name}</h1>
              <h2>{project.headline}</h2>
              <p className="p-case-lede">{project.intro}</p>
              <div className="p-case-actions">
                {project.url ? <a href={project.url} target="_blank" rel="noopener noreferrer" className="p-btn p-btn-blue">{project.cta} <span aria-hidden="true">↗</span></a> : <Link href="/#contact" className="p-btn p-btn-blue">Discuss a similar project <span aria-hidden="true">↗</span></Link>}
                <span className="p-case-kind">{project.kind}</span>
              </div>
            </div>
            <figure className="p-case-figure">
              <PortfolioProof project={project} detail />
              <figcaption>{project.gallery[0].caption}</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <div className="p-wrap p-case-content">
        <div className="p-case-details">
          <div className="p-case-story">
            <section className="p-story-section"><p className="p-kicker">01 / Context</p><h2>Challenge</h2><p>{project.challenge}</p></section>
            <section className="p-story-section"><p className="p-kicker">02 / Approach</p><h2>Solution</h2><p>{project.solution}</p></section>
          </div>
          <section className="p-deliver-box">
            <p className="p-kicker">03 / Scope</p><h2>Deliverables</h2>
            <ol className="p-deliver-list">
              {project.deliverables.map(([label, body], i) => (
                <li key={label} className="p-deliver-item"><span className="p-deliver-number" aria-hidden="true">{String(i + 1).padStart(2,"0")}</span><div><h3>{label}</h3><p>{body}</p></div></li>
              ))}
            </ol>
          </section>
        </div>
        {project.gallery.length > 1 && <section className="p-gallery-section">
          <p className="p-kicker">04 / Visual proof</p><h2 className="p-heading">A closer look.</h2>
          <div className="p-gallery">
            {project.gallery.slice(1).map(img => (
              <figure key={img.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} width={1440} height={900} loading="lazy" decoding="async" />
                <figcaption>{img.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>}
        {!!project.videos?.length && <section className="p-gallery-section">
          <p className="p-kicker">Actual video excerpts</p><h2 className="p-heading">See the edit.</h2>
          <div className="p-gallery p-video-gallery">{project.videos.map(clip => <figure key={clip.src}>
            <video src={clip.src} poster={clip.poster} controls preload="none" playsInline muted aria-label={clip.caption} />
            <figcaption>{clip.caption}</figcaption>
          </figure>)}</div>
        </section>}
        <aside className="p-evidence"><h2>What is verified</h2><p>{project.evidence}</p></aside>
        <div className="p-endline">
          <div className="p-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <Link href="/work">← Explore all selected work</Link>
        </div>
      </div>
    </main>
  );
}
