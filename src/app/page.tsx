import Link from "next/link";
import { ArrowRight, Flame, TimerOff } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await requireUser(); const prisma = getPrisma(); const now = new Date();
  const start = new Date(now); start.setHours(0,0,0,0); const end = new Date(now); end.setHours(23,59,59,999);
  const where = { assignedUserId: user.id, status: "active", doNotContact: false };
  const [due, overdue, highIntent, segments, queue] = await Promise.all([
    prisma.lead.count({ where: { ...where, nextFollowUpAt: { gte: start, lte: end } } }),
    prisma.lead.count({ where: { ...where, nextFollowUpAt: { lt: start } } }),
    prisma.lead.count({ where: { ...where, leadScore: { gte: 8 } } }),
    prisma.segment.findMany({ where: { active: true }, include: { _count: { select: { leads: { where: { assignedUserId: user.id } } } } } }),
    prisma.lead.findMany({ where: { ...where, nextFollowUpAt: { lte: end } }, include: { currentStage: true }, orderBy: [{ leadScore: "desc" }, { nextFollowUpAt: "asc" }], take: 5 }),
  ]);
  return <div className="container-narrow">
    <PageHeader eyebrow={new Intl.DateTimeFormat("zh-MY",{weekday:"long",month:"long",day:"numeric"}).format(now)} title="Today" subtitle="先处理到期，再跟进高意向。" />
    <div className="grid2" style={{ marginBottom: 18 }}>
      <div className="card"><div className="muted">到期</div><div className="metric">{due}</div></div>
      <div className="card"><div className="muted">Overdue</div><div className="metric" style={{color:"#ff9caa"}}>{overdue}</div></div>
      <div className="card"><div className="muted">High Intent</div><div className="metric" style={{color:"#ffca6a"}}>{highIntent}</div></div>
      <Link className="card" href="/sales/queue" style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><div><div className="muted">Today Queue</div><b>开始处理</b></div><ArrowRight/></Link>
    </div>
    <div className="row" style={{justifyContent:"space-between",marginBottom:10}}><h2 className="section-title">顾客群</h2><Link href="/sales/leads" className="muted">查看全部</Link></div>
    <div className="stack" style={{marginBottom:22}}>{segments.map(s=><Link className="card row" href={`/segments/${s.id}`} key={s.id} style={{justifyContent:"space-between"}}><div className="truncate"><b>{s.name}</b><div className="muted" style={{fontSize:13,marginTop:4}}>{s.industryCode} · {s._count.leads} leads</div></div><ArrowRight size={18}/></Link>)}</div>
    <h2 className="section-title" style={{marginBottom:10}}>优先处理</h2>
    <div className="stack">{queue.length ? queue.map(lead=><Link href={`/sales/follow-up/${lead.id}?message=${lead.nextMessageId ?? ""}`} className="card" key={lead.id}>
      <div className="row" style={{justifyContent:"space-between"}}><b className="truncate">{lead.name}</b><span className="tag">{lead.leadScore>=8?<><Flame size={13}/> High Intent</>:lead.nextFollowUpAt&&lead.nextFollowUpAt<start?<><TimerOff size={13}/> Overdue</>:"Due Today"}</span></div>
      <div className="muted" style={{fontSize:13,marginTop:7}}>{lead.currentStage.name} · {lead.nextFollowUpReason}</div>
    </Link>):<div className="card muted">今天没有到期跟进。</div>}</div>
  </div>;
}
