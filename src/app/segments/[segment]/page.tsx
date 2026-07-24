import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadRow } from "@/components/lead-row";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SegmentPage({ params }: { params: Promise<{segment:string}> }) {
  const user=await requireUser(); const {segment}=await params; const prisma=getPrisma();
  const item=await prisma.segment.findUnique({where:{id:segment}}); if(!item) notFound();
  const leads=await prisma.lead.findMany({where:{segmentId:segment,assignedUserId:user.id},include:{currentStage:true},orderBy:{updatedAt:"desc"},take:20});
  const active=leads.filter(x=>!x.doNotContact&&!x.currentStage.isTerminal).length; const won=leads.filter(x=>x.currentStageId==="S18_WON").length; const high=leads.filter(x=>x.leadScore>=8).length;
  return <div className="container-narrow"><PageHeader eyebrow={item.industryCode} title={item.name} subtitle="顾客群 Dashboard · 最近 20 个 Leads"/>
    <div className="grid2" style={{marginBottom:18}}><div className="card"><span className="muted">Active</span><div className="metric">{active}</div></div><div className="card"><span className="muted">High Intent</span><div className="metric">{high}</div></div><div className="card"><span className="muted">Won</span><div className="metric">{won}</div></div><Link href={`/sales/queue?segment=${segment}`} className="card"><span className="muted">Queue</span><div style={{fontWeight:800,marginTop:9}}>处理跟进 →</div></Link></div>
    <div className="row" style={{justifyContent:"space-between",marginBottom:10}}><h2 className="section-title">最近 Leads</h2><Link className="btn btn-primary" href={`/sales/leads/new?segment=${segment}`}>＋ Add</Link></div>
    <div className="stack">{leads.length?leads.map(x=><LeadRow key={x.id} lead={x}/>):<div className="card muted">还没有 Lead，先加入第一位顾客。</div>}</div>
  </div>;
}
