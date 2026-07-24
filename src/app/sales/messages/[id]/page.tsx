import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic="force-dynamic";
export default async function MessageDetail({params}:{params:Promise<{id:string}>}){await requireUser();const {id}=await params;const item=await getPrisma().messageTemplate.findUnique({where:{id},include:{segment:true}});if(!item)notFound();return <div className="container-narrow"><PageHeader eyebrow={item.segment.name} title={item.title} subtitle={`${item.id} · version ${item.version} · revision ${item.revision}`}/><div className="stack"><section className="card"><div className="eyebrow">唯一目标</div><h2>{item.goal}</h2></section><section className="card"><div style={{whiteSpace:"pre-wrap",lineHeight:1.7}}>{item.body}</div></section><section className="card"><h2 className="section-title">Choices</h2><pre style={{whiteSpace:"pre-wrap",color:"#bcbcc7"}}>{JSON.stringify(item.choices,null,2)}</pre></section><section className="card"><h2 className="section-title">Possible Transitions</h2><pre style={{whiteSpace:"pre-wrap",color:"#bcbcc7"}}>{JSON.stringify(item.possibleTransitions,null,2)}</pre></section></div></div>}
