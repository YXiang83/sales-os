import { notFound } from "next/navigation";
import { DncButton } from "@/components/dnc-button";
import { FollowUpActions } from "@/components/follow-up-actions";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic="force-dynamic";

export default async function FollowUpPage({params,searchParams}:{params:Promise<{leadId:string}>;searchParams:Promise<{message?:string}>}) {
  const user=await requireUser();const {leadId}=await params;const {message}=await searchParams;const prisma=getPrisma();
  const lead=await prisma.lead.findFirst({where:{id:leadId,assignedUserId:user.id},include:{segment:true,currentStage:true,messageLogs:{orderBy:{sentAt:"desc"},take:5}}});if(!lead)notFound();
  const messageId=message||lead.nextMessageId;const template=messageId?await prisma.messageTemplate.findUnique({where:{id:messageId}}):null;if(!template)notFound();
  const choices=template.choices as {choice_id:string;label:string}[];const transitions=template.possibleTransitions as {customer_reply_type:string;next_stage_id:string;next_message_id?:string}[];
  return <div className="container-narrow"><PageHeader eyebrow="Follow-up Action" title={lead.name} subtitle={`${lead.segment.name} · ${lead.region||"未填地区"} · ${lead.estimatedYears??"?"} 年`}/><div className="stack">
    <section className="card stack"><div><span className="muted">当前 Stage</span><div style={{marginTop:7}}><span className="tag">{lead.currentStage.name}</span></div></div><div><div className="muted">内部主页链接</div><div className="row" style={{marginTop:6,flexWrap:"wrap"}}>{lead.personalProfileUrl?<a className="tag" href={lead.personalProfileUrl} target="_blank">个人主页 ↗</a>:<span className="tag">未填个人主页</span>}{lead.companyProfileUrl?<a className="tag" href={lead.companyProfileUrl} target="_blank">公司主页 ↗</a>:<span className="tag">未填公司主页</span>}</div><small className="muted">内部资料，不发送给顾客</small></div></section>
    <section className="card"><div className="eyebrow">为什么现在要 Follow-up</div><p style={{marginBottom:0}}>{lead.nextFollowUpReason||"根据顾客当前状态重新跟进"}</p></section>
    <section className="card"><h2 className="section-title">顾客最后回复</h2><p>{lead.lastCustomerReply||"还没有回复"}</p><span className="tag">{lead.replyCategory||"未分类"}</span></section>
    <details className="card"><summary><b>上一次发送的 Message</b></summary><div className="muted">{lead.lastMessageId||"尚未发送"}</div><p style={{display:"-webkit-box",WebkitLineClamp:4,WebkitBoxOrient:"vertical",overflow:"hidden",whiteSpace:"pre-wrap"}}>{lead.messageLogs.find(x=>x.direction==="outbound")?.finalBody||"—"}</p></details>
    <section className="card"><div className="eyebrow">本次唯一目标</div><h2 style={{fontSize:20,marginBottom:0}}>{template.goal}</h2></section>
    <FollowUpActions leadId={lead.id} phone={lead.whatsappNumber} messageId={template.id} body={template.body} choices={choices} transitions={transitions}/>
    <details className="card"><summary><b>最近历史（{lead.messageLogs.length}）</b></summary>{lead.messageLogs.map(x=><div key={x.id} style={{padding:"9px 0",borderTop:"1px solid #282832",fontSize:14}}><span className="muted">{x.direction==="outbound"?"发出":"收到"} · {x.sentAt.toLocaleString("zh-MY")}</span><div style={{marginTop:5}}>{x.finalBody}</div></div>)}</details>
    <details className="card"><summary><b>更多操作</b></summary><DncButton id={lead.id}/></details>
  </div></div>;
}
