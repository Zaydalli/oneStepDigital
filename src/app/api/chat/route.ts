import { NextRequest, NextResponse } from "next/server";
import { faq, handoffUrl } from "@/lib/chat";
export const runtime = "nodejs";
const fallback = "Fadlan kooxda kala xiriir WhatsApp +252615894875 ama info@onestepdigital.co.";
export async function POST(req: NextRequest) {
 const reply=(text:string,extra:Record<string,unknown>={})=>NextResponse.json({reply:text,mode:"faq",handoffUrl,...extra},{headers:{"Cache-Control":"no-store"}});
 if(req.headers.get("origin")!==req.nextUrl.origin) return new NextResponse(null,{status:403});
 if(!req.headers.get("content-type")?.includes("application/json"))return new NextResponse(null,{status:415});
 const raw=await req.text();if(Buffer.byteLength(raw)>10000)return new NextResponse(null,{status:413});
 let b;try{b=JSON.parse(raw);}catch{return new NextResponse(null,{status:400});}
 if(typeof b.message!=="string"||!b.message.trim()||b.message.length>1000)return new NextResponse(null,{status:400});
 // Recent turns from the page give Gemini context; they are not stored unless the visitor opted in.
 const history=Array.isArray(b.history)?b.history.filter((h:{role?:unknown;text?:unknown})=>(h?.role==="user"||h?.role==="assistant")&&typeof h?.text==="string").slice(-6).map((h:{role:string;text:string})=>({role:h.role,text:h.text.slice(0,800)})):[];
 // Keyword FAQ is only the fallback when Gemini/the Worker is unavailable.
 const known=faq(b.message),session=req.cookies.get("os_chat")?.value||crypto.randomUUID();
 const finish=(text:string,extra:Record<string,unknown>={})=>{const r=reply(text,extra);if(b.consent===true||extra.quote===true)r.cookies.set("os_chat",session,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",maxAge:30*86400,path:"/api/chat"});return r;};
 const {CLOUDFLARE_CHAT_URL,CLOUDFLARE_CHAT_SECRET}=process.env;
 if(CLOUDFLARE_CHAT_URL&&CLOUDFLARE_CHAT_SECRET){try{
  const url=new URL(CLOUDFLARE_CHAT_URL);if(url.protocol!=="https:")throw Error("HTTPS required");
  const r=await fetch(url,{method:"POST",headers:{"Authorization":`Bearer ${CLOUDFLARE_CHAT_SECRET}`,"Content-Type":"application/json"},body:JSON.stringify({message:b.message,session,consent:b.consent===true,faq:known||null,history}),signal:AbortSignal.timeout(20000),cache:"no-store"});
  if(!r.ok)throw Error("Worker unavailable");const d=await r.json();
  if(typeof d.reply!=="string")throw Error("Invalid reply");
  // A quote request needs the session cookie so the approved price can be shown when the visitor returns.
  return finish(d.reply,{mode:d.mode==="ai"?"ai":"faq",storage:d.storage,quote:d.quote===true});
 }catch{}}
 return finish(known||fallback,{storage:b.consent===true?"failed":"not_requested"});
}

// Approved quotes waiting for this visitor (only for browsers that asked for a quote or opted in to saving).
export async function GET(req: NextRequest) {
 const none=()=>NextResponse.json({messages:[]},{headers:{"Cache-Control":"no-store"}});
 const session=req.cookies.get("os_chat")?.value;
 const {CLOUDFLARE_CHAT_URL,CLOUDFLARE_CHAT_SECRET}=process.env;
 if(!session||!/^[-a-zA-Z0-9]{20,80}$/.test(session)||!CLOUDFLARE_CHAT_URL||!CLOUDFLARE_CHAT_SECRET)return none();
 try{
  const url=new URL(CLOUDFLARE_CHAT_URL);if(url.protocol!=="https:")return none();
  url.pathname=url.pathname.replace(/\/chat\/?$/,"")+"/inbox";
  const r=await fetch(url,{method:"POST",headers:{"Authorization":`Bearer ${CLOUDFLARE_CHAT_SECRET}`,"Content-Type":"application/json"},body:JSON.stringify({session}),signal:AbortSignal.timeout(10000),cache:"no-store"});
  if(!r.ok)return none();const d=await r.json();
  const messages=Array.isArray(d.messages)?d.messages.filter((m:unknown)=>typeof m==="string").slice(0,5):[];
  return NextResponse.json({messages},{headers:{"Cache-Control":"no-store"}});
 }catch{return none();}
}
