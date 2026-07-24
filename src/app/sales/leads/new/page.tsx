import { AddLeadForm } from "@/components/add-lead-form";
import { PageHeader } from "@/components/page-header";
import { getPrisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function NewLead({searchParams}:{searchParams:Promise<{segment?:string}>}) {
  await requireUser(); const {segment}=await searchParams; const segments=await getPrisma().segment.findMany({where:{active:true},select:{id:true,name:true}});
  return <div className="container-narrow"><PageHeader eyebrow="New Lead" title="加入潜在顾客" subtitle="先收最低必要资料，之后再补充。"/><AddLeadForm segments={segments} initialSegment={segment}/></div>;
}
