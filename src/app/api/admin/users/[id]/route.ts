import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Context) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const { id } = await ctx.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, avatar: true, role: true, provider: true, createdAt: true },
  });
  if (!user) return NextResponse.json({ success: false, error: "用户不存在" }, { status: 404 });

  return NextResponse.json({ success: true, data: user });
}

export async function PATCH(req: NextRequest, ctx: Context) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const { id } = await ctx.params;
  const body = await req.json();

  const user = await prisma.user.update({
    where: { id },
    data: { role: body.role },
    select: { id: true, email: true, name: true, role: true },
  });

  return NextResponse.json({ success: true, data: user });
}
