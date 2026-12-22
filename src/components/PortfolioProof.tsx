import type { Project } from "@/lib/portfolio";

export default function PortfolioProof({ project, detail = false, eager = false }: { project: Project; detail?: boolean; eager?: boolean }) {
  const type = project.visual ?? (project.slug === "gunaanad" ? "video" : "website");
  const browser = type === "website";
  const kind = { website: ["Website capture", "Public interface"], video: ["Published video", "1:51 · 16:9"], poster: ["Creative proof", project.kind], diagram: ["Workflow illustration", "Fictional data"] }[type];
  const host = browser && project.url ? new URL(project.url).hostname.replace(/^www\./, "") : "";
  return (
    <div className={`p-proof ${project.slug} p-proof-${type}`}>
      <div className="p-proof-top"><b>{kind[0]}</b><small>{kind[1]}</small></div>
      <div className="p-frame">
        {browser && <div className="p-framebar" aria-hidden="true"><span className="p-dots"><i /><i /><i /></span><span>{host}</span></div>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.alt} width={type === "poster" ? 900 : 1440} height={type === "poster" ? 900 : 900} loading={detail || eager ? "eager" : "lazy"} decoding="async" />
      </div>
    </div>
  );
}
