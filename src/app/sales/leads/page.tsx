import Link from "next/link";
import { LeadRow } from "@/components/lead-row";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LeadsPage({searchParams}:{searchParams:Promise<{segment?:string;stage?:string;q?:string}>}) {
  const user=await requireUser(); const search=await searchParams; const prisma=getPrisma();
  const [segments,stages,leads]=await Promise.all([
    prisma.segment.findMany({where:{active:true}}), prisma.stage.findMany({orderBy:{order:"asc"}}),
    prisma.lead.findMany({where:{assignedUserId:user.id,segmentId:search.segment||undefined,currentStageId:search.stage||undefined,name:search.q?{contains:search.q,mode:"insensitive"}:undefined},include:{currentStage:true},orderBy:{updatedAt:"desc"},take:100})
  ]);
  return <div className="container-narrow"><PageHeader eyebrow="CRM" title="所有 Leads" subtitle={`${leads.length} 位顾客`}/>
    <form className="card stack" style={{marginBottom:14}}><input name="q" defaultValue={search.q} className="input" placeholder="搜索姓名"/><div className="grid2"><select name="segment" defaultValue={search.segment} className="input"><option value="">所有顾客群</option>{segments.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select><select name="stage" defaultValue={search.stage} className="input"><option value="">所有 Stage</option>{stages.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></div><button className="btn btn-secondary">筛选</button></form>
    <Link href="/sales/leads/new" className="btn btn-primary" style={{width:"100%",marginBottom:14}}>＋ Add Lead</Link><div className="stack">{leads.map(x=><LeadRow key={x.id} lead={x}/>)}</div>
  </div>;
}
