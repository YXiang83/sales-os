import { Prisma } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { calculateFollowUp, nextColdPurpose } from "@/lib/follow-up";
import { getPrisma } from "@/lib/prisma";

const schema = z.object({
  messageId: z.string(),
  messageBody: z.string(),
  outcome: z.enum(["SENT_WAITING", "REPLIED", "LATER", "REJECTED", "NOT_SENT"]),
  replyText: z.string().optional(),
  replyCategory: z.string().optional(),
  laterAt: z.string().optional(),
  rejectReason: z.string().optional(),
  doNotContact: z.boolean().optional(),
});

type Transition = { customer_reply_type: string; next_stage_id: string; next_message_id?: string };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user.id) return Response.json({ error: "未登录" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: "记录格式不正确" }, { status: 400 });
  if (parsed.data.outcome === "NOT_SENT") return Response.json({ ok: true, unchanged: true });

  const { id } = await params;
  const prisma = getPrisma();
  const lead = await prisma.lead.findFirst({ where: { id, assignedUserId: session.user.id } });
  if (!lead) return Response.json({ error: "Lead 不存在" }, { status: 404 });
  if (lead.doNotContact) return Response.json({ error: "此顾客已设为 Do Not Contact" }, { status: 409 });
  const template = await prisma.messageTemplate.findUnique({ where: { id: parsed.data.messageId } });
  if (!template) return Response.json({ error: "Message Template 不存在" }, { status: 404 });

  const now = new Date();
  let stage = lead.currentStageId;
  let nextAt: Date | null = null;
  let nextMessageId: string | null = null;
  let reason: string | null = null;
  let dnc = false;

  if (parsed.data.outcome === "SENT_WAITING") {
    stage = ["S01_NEW_LEAD", "S02_QUALIFIED"].includes(stage) ? "S03_FIRST_MESSAGE_SENT" : "S04_NO_REPLY";
    const purpose = nextColdPurpose(parsed.data.messageId);
    if (purpose) {
      nextMessageId = (await prisma.messageTemplate.findFirst({ where: { segmentId: lead.segmentId, purpose } }))?.id ?? null;
      const cadence = purpose === "NR-D1" ? "COLD_D1" : purpose === "NR-D3" ? "COLD_D3" : "COLD_D5";
      nextAt = calculateFollowUp(cadence, now);
      reason = `No reply · ${purpose}`;
    }
  } else if (parsed.data.outcome === "REPLIED") {
    const transitions = template.possibleTransitions as unknown as Transition[];
    const transition = transitions.find((item) => item.customer_reply_type === parsed.data.replyCategory)
      ?? transitions.find((item) => item.customer_reply_type === "R22_OTHER");
    stage = transition?.next_stage_id ?? "S05_REPLIED";
    nextMessageId = transition?.next_message_id ?? null;
    dnc = stage === "S21_DO_NOT_CONTACT";
    if (!dnc) {
      nextAt = calculateFollowUp("COLD_D1", now);
      reason = "顾客已回复，需重新判定并跟进";
    }
  } else if (parsed.data.outcome === "LATER") {
    if (!parsed.data.laterAt) return Response.json({ error: "请选择联系时间" }, { status: 400 });
    stage = "S20_FOLLOW_UP_LATER";
    nextAt = calculateFollowUp("SPECIFIC_DATE", now, new Date(parsed.data.laterAt));
    nextMessageId = (await prisma.messageTemplate.findFirst({ where: { segmentId: lead.segmentId, purpose: "REACTIVATE" } }))?.id ?? null;
    reason = "顾客要求迟些联系";
  } else {
    stage = "S21_DO_NOT_CONTACT";
    dnc = true;
  }

  await prisma.$transaction(async (tx) => {
    if (parsed.data.outcome === "SENT_WAITING") {
      await tx.messageLog.create({
        data: { leadId: id, messageId: parsed.data.messageId, finalBody: parsed.data.messageBody, direction: "outbound", sentByUserId: session.user.id },
      });
    }
    if (parsed.data.outcome === "REPLIED" && parsed.data.replyText) {
      await tx.messageLog.create({
        data: {
          leadId: id,
          messageId: parsed.data.messageId,
          finalBody: parsed.data.replyText,
          direction: "inbound",
          sentByUserId: session.user.id,
          metadata: { replyCategory: parsed.data.replyCategory } as Prisma.InputJsonValue,
        },
      });
    }
    await tx.followUp.updateMany({ where: { leadId: id, status: "pending" }, data: { status: "done", completedAt: now } });
    await tx.lead.update({
      where: { id },
      data: {
        previousStageId: lead.currentStageId,
        currentStageId: stage,
        ...(parsed.data.outcome === "SENT_WAITING" ? { lastMessageId: parsed.data.messageId, lastMessageSentAt: now } : {}),
        lastCustomerReply: parsed.data.replyText,
        replyCategory: parsed.data.replyCategory,
        nextMessageId,
        nextFollowUpAt: dnc ? null : nextAt,
        nextFollowUpReason: dnc ? null : reason,
        nextActionType: dnc ? null : nextAt ? "follow_up" : null,
        rejectionReason: parsed.data.rejectReason,
        doNotContact: dnc,
        ...(parsed.data.outcome === "SENT_WAITING" ? { firstContactedAt: lead.firstContactedAt ?? now, lastContactedAt: now } : {}),
      },
    });
    if (nextAt && !dnc) {
      await tx.followUp.create({ data: { leadId: id, scheduledAt: nextAt, reason: reason ?? "Follow-up", messageId: nextMessageId } });
    }
  });
  return Response.json({ ok: true, stage, nextFollowUpAt: nextAt });
}
