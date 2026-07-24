import { hash } from "bcryptjs";
import { z } from "zod";
import { getPrisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const input = z.object({ email: z.string().email(), password: z.string().min(8) }).safeParse(await request.json());
  if (!input.success) return Response.json({ error: "邮箱或密码格式不正确" }, { status: 400 });
  const prisma = getPrisma();
  const email = input.data.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) return Response.json({ error: "邮箱已注册" }, { status: 409 });
  const role = (await prisma.user.count()) === 0 ? "admin" : "member";
  await prisma.user.create({ data: { email, passwordHash: await hash(input.data.password, 12), role } });
  return Response.json({ ok: true, role }, { status: 201 });
}
