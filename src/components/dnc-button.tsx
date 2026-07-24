"use client";
import { useRouter } from "next/navigation";
export function DncButton({id}:{id:string}){const router=useRouter();return <button className="btn btn-danger" onClick={async()=>{if(!confirm("确定停止联系？此 Lead 不会再进入 Queue。"))return;await fetch(`/api/leads/${id}/dnc`,{method:"POST"});router.push("/");router.refresh()}}>⛔ Do Not Contact</button>}
