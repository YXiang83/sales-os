import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LeadDetail({params}:{params:Promise<{id:string}>}) {
  const user=await requireUser(); const {id}=await params; const lead=await getPrisma().lead.findFirst({where:{id,assignedUserId:user.id},include:{currentStage:true,segment:true,messageLogs:{orderBy:{sentAt:"desc"},take:20}}}); if(!lead) notFound();
  return <div className="container-narrow"><PageHeader eyebrow={lead.segment.name} title={lead.name} subtitle={lead.region||"未填地区"}/>
    <div className="card stack"><div><span className="tag">{lead.currentStage.name}</span>{lead.doNotContact&&<span className="tag" style={{marginLeft:6}}>⛔ Do Not Contact</span>}</div><div className="grid2"><div><div className="muted">WhatsApp</div><b>{lead.whatsappNumber}</b></div><div><div className="muted">Lead Score</div><b>{lead.leadScore}/10</b></div></div><div><div className="muted">真实观察</div><p>{lead.realObservation||"—"}</p></div>{lead.nextMessageId&&!lead.doNotContact&&<Link className="btn btn-primary" href={`/sales/follow-up/${lead.id}?message=${lead.nextMessageId}`}>打开 Follow-up Action</Link>}</div>
    <h2 className="section-title" style={{margin:"22px 0 10px"}}>Message History</h2><div className="stack">{lead.messageLogs.map(log=><div className="card" key={log.id}><div className="row" style={{justifyContent:"space-between"}}><b>{log.direction==="outbound"?"↗ 发出":"↙ 收到"}</b><span className="muted" style={{fontSize:12}}>{log.sentAt.toLocaleString("zh-MY")}</span></div><p style={{whiteSpace:"pre-wrap",marginBottom:0}}>{log.finalBody}</p></div>)}</div>
  </div>;
}
