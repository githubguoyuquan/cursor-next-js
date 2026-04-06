import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { cache } from "@/lib/cache";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Context) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const { id } = await ctx.params;
  const item = await prisma.item.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true } }, _count: { select: { comments: true, favorites: true } } },
  });
  if (!item) return NextResponse.json({ success: false, error: "记录不存在" }, { status: 404 });

  return NextResponse.json({ success: true, data: item });
}

export async function PATCH(req: NextRequest, ctx: Context) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const { id } = await ctx.params;
  const body = await req.json();

  const item = await prisma.item.update({
    where: { id },
    data: {
      ...(body.status      !== undefined && { status:      body.status }),
      ...(body.title       !== undefined && { title:       body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.imageUrl    !== undefined && { imageUrl:    body.imageUrl }),
      ...(body.fileUrl     !== undefined && { fileUrl:     body.fileUrl }),
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  cache.del(`items/detail:${id}`);
  cache.delPrefix("items/list:");
  cache.del("admin:stats");
  return NextResponse.json({ success: true, data: item });
}

export async function DELETE(req: NextRequest, ctx: Context) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const { id } = await ctx.params;
  await prisma.item.delete({ where: { id } });
  cache.del(`items/detail:${id}`);
  cache.delPrefix("items/list:");
  cache.delPrefix(`comments:${id}:`);
  cache.del("admin:stats");
  return NextResponse.json({ success: true, message: "删除成功" });
}
