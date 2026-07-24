import { auth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user.id) return Response.json({ error: "未登录" }, { status: 401 });
  const { id } = await params;
  const lead = await getPrisma().lead.updateMany({
    where: { id, assignedUserId: session.user.id },
    data: { currentStageId: "S21_DO_NOT_CONTACT", doNotContact: true, nextFollowUpAt: null, nextMessageId: null, nextActionType: null },
  });
  return Response.json({ ok: lead.count === 1 }, { status: lead.count ? 200 : 404 });
}
