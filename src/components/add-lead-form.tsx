"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Segment = { id:string; name:string };

export function AddLeadForm({segments,initialSegment}:{segments:Segment[];initialSegment?:string}) {
  const router=useRouter(); const [step,setStep]=useState(1); const [loading,setLoading]=useState(false); const [error,setError]=useState("");
  const [data,setData]=useState<Record<string,string|boolean>>({segmentId:initialSegment||segments[0]?.id||"",name:"",whatsappNumber:"",leadScore:"5"});
  const set=(key:string,value:string|boolean)=>setData(old=>({...old,[key]:value}));
  async function save(isDraft=false) {
    if(!data.name||!data.whatsappNumber){setError("姓名和 WhatsApp 为必填");setStep(1);return}
    setLoading(true);setError("");
    const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,estimatedYears:data.estimatedYears?Number(data.estimatedYears):undefined,leadScore:Number(data.leadScore),hasWebsite:data.hasWebsite===""?undefined:data.hasWebsite,isDraft})});
    if(!response.ok){setError((await response.json()).error||"保存失败");setLoading(false);return}
    const result=await response.json();router.push(isDraft?"/sales/leads":`/sales/follow-up/${result.id}`);router.refresh();
  }
  return <div className="stack">
    <div className="row" aria-label="步骤"><span className={`tag ${step===1?"": "muted"}`}>1 基础资料</span><span className="muted">→</span><span className={`tag ${step===2?"":"muted"}`}>2 Qualification</span></div>
    {step===1?<div className="card stack">
      <label><span className="label">Segment</span><select className="input" value={String(data.segmentId)} onChange={e=>set("segmentId",e.target.value)}>{segments.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label><span className="label">姓名 *</span><input className="input" value={String(data.name)} onChange={e=>set("name",e.target.value)} autoComplete="name"/></label>
      <label><span className="label">WhatsApp *</span><input className="input" type="tel" inputMode="tel" placeholder="01x 自动补 6" value={String(data.whatsappNumber)} onChange={e=>set("whatsappNumber",e.target.value)}/></label>
      <label><span className="label">个人主页</span><input className="input" type="url" inputMode="url" value={String(data.personalProfileUrl||"")} onChange={e=>set("personalProfileUrl",e.target.value)}/><small className="muted">内部资料，不发送给顾客</small></label>
      <label><span className="label">公司主页</span><input className="input" type="url" inputMode="url" value={String(data.companyProfileUrl||"")} onChange={e=>set("companyProfileUrl",e.target.value)}/><small className="muted">内部资料，不发送给顾客</small></label>
      <label><span className="label">地区</span><input className="input" value={String(data.region||"")} onChange={e=>set("region",e.target.value)}/></label>
    </div>:<div className="card stack">
      <label><span className="label">推测年资</span><input className="input" type="number" min="0" value={String(data.estimatedYears||"")} onChange={e=>set("estimatedYears",e.target.value)}/></label>
      <label><span className="label">真实观察</span><textarea className="input" value={String(data.realObservation||"")} onChange={e=>set("realObservation",e.target.value)} placeholder="只写你确实看到的事实"/></label>
      <label><span className="label">已有网站？</span><select className="input" value={String(data.hasWebsite??"")} onChange={e=>set("hasWebsite",e.target.value===""?"":e.target.value==="true")}><option value="">未知</option><option value="true">有</option><option value="false">没有</option></select></label>
      <label><span className="label">目前获客来源</span><input className="input" value={String(data.currentAcquisition||"")} onChange={e=>set("currentAcquisition",e.target.value)}/></label>
      <label><span className="label">主要痛点</span><textarea className="input" value={String(data.mainPainPoint||"")} onChange={e=>set("mainPainPoint",e.target.value)}/></label>
      <label><span className="label">Lead Score：{String(data.leadScore)}</span><input style={{width:"100%",minHeight:44}} type="range" min="1" max="10" value={String(data.leadScore)} onChange={e=>set("leadScore",e.target.value)}/></label>
      <label><span className="label">内部备注</span><textarea className="input" value={String(data.internalNotes||"")} onChange={e=>set("internalNotes",e.target.value)}/></label>
    </div>}
    {error&&<div role="alert" style={{color:"#ff9caa"}}>{error}</div>}
    <div className="sticky-actions">{step===1?<button className="btn btn-secondary" onClick={()=>save(true)} disabled={loading}>存草稿</button>:<button className="btn btn-secondary" onClick={()=>setStep(1)}>← Back</button>}<button className="btn btn-primary" onClick={()=>step===1?setStep(2):save(false)} disabled={loading}>{step===1?"Next →":loading?"保存中…":"保存 Lead"}</button></div>
  </div>;
}
