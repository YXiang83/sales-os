import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function LeadRow({ lead, action = false }: { lead: { id:string; name:string; region:string|null; leadScore:number; nextMessageId:string|null; currentStage:{name:string} }; action?: boolean }) {
  return <Link className="card row" style={{justifyContent:"space-between"}} href={action ? `/sales/follow-up/${lead.id}?message=${lead.nextMessageId ?? ""}` : `/sales/leads/${lead.id}`}>
    <div className="truncate"><div className="row"><b className="truncate">{lead.name}</b><span className="tag">Score {lead.leadScore}</span></div><div className="muted truncate" style={{fontSize:13,marginTop:6}}>{lead.currentStage.name} · {lead.region || "未填地区"}</div></div><ChevronRight size={18}/>
  </Link>;
}
