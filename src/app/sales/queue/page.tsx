import { LeadRow } from "@/components/lead-row";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QueuePage({searchParams}:{searchParams:Promise<{segment?:string}>}) {
  const user=await requireUser(); const {segment}=await searchParams; const now=new Date(); const start=new Date(now);start.setHours(0,0,0,0);const end=new Date(now);end.setHours(23,59,59,999);
  const leads=await getPrisma().lead.findMany({where:{assignedUserId:user.id,doNotContact:false,status:"active",segmentId:segment,nextFollowUpAt:{not:null}},include:{currentStage:true},orderBy:[{nextFollowUpAt:"asc"},{leadScore:"desc"}]});
  const groups=[{title:"Overdue",items:leads.filter(x=>x.nextFollowUpAt!<start)},{title:"Due Today",items:leads.filter(x=>x.nextFollowUpAt!>=start&&x.nextFollowUpAt!<=end)},{title:"Upcoming",items:leads.filter(x=>x.nextFollowUpAt!>end)}];
  return <div className="container-narrow"><PageHeader eyebrow="Action Queue" title="Today Queue" subtitle="依状态与意向排序，不按固定时间盲目轰炸。"/>
    <div className="stack">{groups.map(group=><section key={group.title}><div className="row" style={{justifyContent:"space-between",margin:"5px 0 9px"}}><h2 className="section-title">{group.title}</h2><span className="tag">{group.items.length}</span></div><div className="stack">{group.items.length?group.items.slice(0,20).map(x=><LeadRow action key={x.id} lead={x}/>):<div className="card muted">没有项目</div>}</div></section>)}</div>
  </div>;
}
