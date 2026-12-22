import type { Project } from "@/lib/portfolio";

/** The visual is an actual approved capture or video frame, never a generated interface mock-up. */
export default function PortfolioProof({ project, detail = false, eager = false }: { project: Project; detail?: boolean; eager?: boolean }) {
  const video = project.slug === "gunaanad";
  const host = new URL(project.url).hostname.replace(/^www\./, "");
  return (
    <div className={`p-proof ${project.slug}`}>
      <div className="p-proof-top"><b>{video ? "Published video" : "Website capture"}</b><small>{video ? "1:51 · 16:9" : "Public interface"}</small></div>
      <div className="p-frame">
        {!video && <div className="p-framebar" aria-hidden="true"><span className="p-dots"><i /><i /><i /></span><span>{host}</span></div>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.alt} width={video ? 1440 : 1348} height={video ? 810 : 926} loading={detail || eager ? "eager" : "lazy"} decoding="async" />
      </div>
    </div>
  );
}
