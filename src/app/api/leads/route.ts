import { z } from "zod";
import { auth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { normalizeMalaysiaPhone } from "@/lib/phone";

const leadSchema = z.object({
  segmentId: z.string(),
  name: z.string().min(1),
  whatsappNumber: z.string().min(8),
  companyName: z.string().optional(),
  personalProfileUrl: z.string().optional(),
  companyProfileUrl: z.string().optional(),
  region: z.string().optional(),
  estimatedYears: z.coerce.number().int().optional(),
  hasWebsite: z.boolean().optional(),
  currentAcquisition: z.string().optional(),
  mainPainPoint: z.string().optional(),
  realObservation: z.string().optional(),
  leadScore: z.coerce.number().min(1).max(10).default(5),
  internalNotes: z.string().optional(),
  isDraft: z.boolean().default(false),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user.id) return Response.json({ error: "未登录" }, { status: 401 });
  const parsed = leadSchema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: "资料不完整", details: parsed.error.flatten() }, { status: 400 });
  const prisma = getPrisma();
  const segment = await prisma.segment.findUnique({ where: { id: parsed.data.segmentId } });
  if (!segment) return Response.json({ error: "顾客群不存在" }, { status: 404 });
  const hook = await prisma.messageTemplate.findFirst({ where: { segmentId: segment.id, purpose: "HOOK" }, orderBy: { id: "asc" } });
  const lead = await prisma.lead.create({
    data: {
      ...parsed.data,
      whatsappNumber: normalizeMalaysiaPhone(parsed.data.whatsappNumber),
      industryCode: segment.industryCode,
      currentStageId: "S01_NEW_LEAD",
      nextMessageId: hook?.id,
      nextFollowUpAt: new Date(),
      nextFollowUpReason: "First Hook Message",
      assignedUserId: session.user.id,
    },
  });
  return Response.json({ id: lead.id }, { status: 201 });
}
