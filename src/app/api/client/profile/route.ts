import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true, email: true, name: true, avatar: true, provider: true, role: true, createdAt: true,
      _count: { select: { items: true, comments: true, favorites: true } },
    },
  });

  if (!user) return NextResponse.json({ success: false, error: "用户不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: user });
}

export async function PATCH(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const body = await req.json();
  const user = await prisma.user.update({
    where: { id: payload.userId },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.avatar !== undefined && { avatar: body.avatar }),
    },
    select: { id: true, email: true, name: true, avatar: true, provider: true, role: true },
  });

  return NextResponse.json({ success: true, data: user });
}
