"use client";
import { useState } from "react";
import Link from "next/link";
import PortfolioProof from "@/components/PortfolioProof";
import type { Project } from "@/lib/portfolio";
const groups = [
 ["all","All work"],["web","Websites & Web Apps"],["social","Social Media & Paid Ads"],["design","Design & Branding"],["video","AI Video & Editing"],["automation","Chatbots & Automation"],["qr","QR Menus & Demos"],
] as const;
export default function WorkExplorer({projects}:{projects:Project[]}) {
 const [group,setGroup]=useState<string>("all");
 const filtered=group==="all"?projects:projects.filter(p=>p.groups.includes(group));
 return <>
  <div className="p-explore">
   <div className="p-filter-list" role="group" aria-label="Filter projects by service">
    {groups.map(([key,label])=><button type="button" key={key} onClick={()=>setGroup(key)} aria-pressed={group===key}>{label}<span>{key==="all"?projects.length:projects.filter(p=>p.groups.includes(key)).length}</span></button>)}
   </div>
   <div className="p-filter-note" role="status"><strong>{filtered.length} project{filtered.length===1?"":"s"}</strong><span>{group==="qr"?"Interactive menu demo; no deployed QR or payments claimed.":group==="video"?"Actual video examples; AI-assisted work is explicitly identified.":"Actual visual evidence, with historical campaigns and supplied samples identified."}</span></div>
  </div>
  <div className="p-grid">
    {filtered.map((p,index)=><article key={p.slug} className="p-card">
      <Link href={`/work/${p.slug}`} className="p-card-link" aria-label={`Read case study: ${p.name}`}>
        <PortfolioProof project={p} eager={index<2}/>
        <div className="work-caption">
          <div><p className="p-kicker">{String(projects.indexOf(p)+1).padStart(2,"0")} / {p.kind}</p><h2>{p.name}</h2><p>{p.headline}</p></div>
          <span aria-hidden="true">→</span>
        </div>
      </Link>
    </article>)}
  </div>
 </>;
}
