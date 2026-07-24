"use client";

import { Check, Copy, ExternalLink, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Choice={choice_id:string;label:string};
type Transition={customer_reply_type:string;next_stage_id:string;next_message_id?:string};
type Outcome="SENT_WAITING"|"REPLIED"|"LATER"|"REJECTED"|"NOT_SENT";

export function FollowUpActions({leadId,phone,messageId,body,choices,transitions}:{leadId:string;phone:string;messageId:string;body:string;choices:Choice[];transitions:Transition[]}) {
  const router=useRouter(); const [edit,setEdit]=useState(false); const [text,setText]=useState(body); const [copied,setCopied]=useState(false); const [open,setOpen]=useState(false); const [outcome,setOutcome]=useState<Outcome>("SENT_WAITING"); const [replyText,setReplyText]=useState(""); const [replyCategory,setReplyCategory]=useState("R02_POSITIVE_INTEREST"); const [laterAt,setLaterAt]=useState(""); const [rejectReason,setRejectReason]=useState(""); const [dnc,setDnc]=useState(true); const [saving,setSaving]=useState(false); const [error,setError]=useState("");
  async function copy(){await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1800)}
  async function submit(){setSaving(true);setError("");const response=await fetch(`/api/leads/${leadId}/record`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messageId,messageBody:text,outcome,replyText,replyCategory,laterAt,rejectReason,doNotContact:dnc})});if(!response.ok){setError((await response.json()).error||"保存失败");setSaving(false);return}setOpen(false);router.push("/");router.refresh()}
  return <>
    <section className="card stack" style={{borderColor:"#334873"}}>
      <div className="row" style={{justifyContent:"space-between"}}><span className="eyebrow">Message Card</span><span className="tag">{messageId}</span></div>
      <label className="row" style={{minHeight:44}}><input type="checkbox" checked={edit} onChange={e=>setEdit(e.target.checked)}/><b>Edit before send</b></label>
      {edit?<textarea className="input" value={text} onChange={e=>setText(e.target.value)} style={{minHeight:220}}/>:<div style={{whiteSpace:"pre-wrap",lineHeight:1.65}}>{text}</div>}
      <div className="grid2"><button className="btn btn-secondary" onClick={copy}>{copied?<><Check size={17}/> 已复制</>:<><Copy size={17}/> Copy</>}</button><a className="btn btn-primary" target="_blank" rel="noreferrer" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`}><ExternalLink size={17}/> Open WhatsApp</a></div>
      <div className="muted" style={{fontSize:13,textAlign:"center"}}>WhatsApp 跳转 ≠ 已发送，回来必须记录结果</div>
    </section>
    <section className="card"><h2 className="section-title">给顾客的选择</h2><div className="stack" style={{marginTop:10}}>{choices.map(x=><div key={x.choice_id} className="row"><span className="tag">{x.choice_id}</span><span>{x.label}</span></div>)}</div></section>
    <section className="card"><h2 className="section-title">发送后可能的下一分支</h2><div className="stack" style={{marginTop:10}}>{transitions.map((x,i)=><div key={`${x.customer_reply_type}-${i}`} style={{fontSize:14}}><span className="muted">{x.customer_reply_type}</span> → {x.next_stage_id}{x.next_message_id?` · ${x.next_message_id}`:""}</div>)}</div></section>
    <button className="btn btn-primary" style={{width:"100%"}} onClick={()=>setOpen(true)}><Send size={18}/> 记录发送结果</button>
    {open&&<div className="sheet-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><div className="sheet" role="dialog" aria-modal="true" aria-label="记录发送结果"><div className="sheet-handle"/><h2 style={{marginTop:0}}>记录发送结果</h2><p className="muted">只有选择 A，系统才视为已发送并安排 cold cadence。</p>
      <div className="stack">{([
        ["SENT_WAITING","A. 已发送等待回复"],["REPLIED","B. 顾客已回复"],["LATER","C. 顾客要求迟些联系"],["REJECTED","D. 顾客拒绝"],["NOT_SENT","E. 还未发送"]
      ] as [Outcome,string][]).map(([value,label])=><button key={value} className={`radio-option ${outcome===value?"selected":""}`} onClick={()=>setOutcome(value)}><span>{outcome===value?"◉":"○"}</span><b>{label}</b></button>)}</div>
      {outcome==="REPLIED"&&<div className="stack" style={{marginTop:12}}><label><span className="label">回复原文</span><textarea className="input" value={replyText} onChange={e=>setReplyText(e.target.value)} required/></label><label><span className="label">Reply Category</span><select className="input" value={replyCategory} onChange={e=>setReplyCategory(e.target.value)}>{replyCategories.map(x=><option value={x[0]} key={x[0]}>{x[0]} · {x[1]}</option>)}</select></label></div>}
      {outcome==="LATER"&&<label style={{display:"block",marginTop:12}}><span className="label">指定日期时间</span><input className="input" type="datetime-local" value={laterAt} onChange={e=>setLaterAt(e.target.value)}/></label>}
      {outcome==="REJECTED"&&<div className="stack" style={{marginTop:12}}><label><span className="label">拒绝原因</span><input className="input" value={rejectReason} onChange={e=>setRejectReason(e.target.value)}/></label><label className="row" style={{minHeight:44}}><input type="checkbox" checked={dnc} onChange={e=>setDnc(e.target.checked)}/><b>Do Not Contact</b></label></div>}
      {error&&<div role="alert" style={{color:"#ff9caa",marginTop:10}}>{error}</div>}<div className="grid2" style={{marginTop:16}}><button className="btn btn-secondary" onClick={()=>setOpen(false)}>取消</button><button className="btn btn-primary" disabled={saving} onClick={submit}>{saving?"保存中…":"保存结果"}</button></div>
    </div></div>}
  </>;
}

const replyCategories=[["R01_PERMISSION_TO_VIEW","允许查看"],["R02_POSITIVE_INTEREST","正面兴趣"],["R03_ASK_PRICE","询问价格"],["R04_ASK_DETAILS","询问详情"],["R05_ALREADY_SOCIAL_MEDIA","已有社媒"],["R06_ALREADY_HAS_WEBSITE","已有网站"],["R07_NO_CONTENT","没有内容"],["R08_TOO_BUSY","太忙"],["R09_NOT_NOW","暂时不要"],["R10_NO_NEED","没有需要"],["R11_ASK_LEAD_RESULT","询问成效"],["R12_DISCOUNT_REQUEST","要求折扣"],["R13_ASK_SELF_EDIT","询问自助编辑"],["R14_ASK_TIMELINE","询问时间"],["R15_ASK_PROOF","要求证明"],["R16_ASK_MONTHLY_FEE","询问月费"],["R17_ASK_WHAT_INCLUDED","包含什么"],["R18_NEEDS_PARTNER_APPROVAL","需伙伴同意"],["R19_FOLLOW_UP_LATER","稍后跟进"],["R20_CLEAR_REJECTION","明确拒绝"],["R21_UNCLEAR_REPLY","不明确"],["R22_OTHER","其他"]];
