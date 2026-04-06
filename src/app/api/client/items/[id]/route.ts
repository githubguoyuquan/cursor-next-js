import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { cache, TTL } from "@/lib/cache";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Context) {
  const { id } = await ctx.params;

  const item = await cache.get(
    `items/detail:${id}`,
    () => prisma.item.findFirst({
      where: { id, status: "active" },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true, favorites: true } },
      },
    }),
    TTL.ITEM_DETAIL
  );

  if (!item) return NextResponse.json({ success: false, error: "内容不存在" }, { status: 404 });
  const res = NextResponse.json({ success: true, data: item });
  res.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
  return res;
}

export async function PUT(req: NextRequest, ctx: Context) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const { id } = await ctx.params;
  const existing = await prisma.item.findFirst({ where: { id, userId: payload.userId } });
  if (!existing) return NextResponse.json({ success: false, error: "内容不存在" }, { status: 404 });

  const { title, description, imageUrl, fileUrl } = await req.json();
  if (!title?.trim()) return NextResponse.json({ success: false, error: "标题不能为空" }, { status: 400 });

  const item = await prisma.item.update({
    where: { id },
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      imageUrl: imageUrl ?? existing.imageUrl,
      fileUrl: fileUrl ?? existing.fileUrl,
      status: "pending",
    },
  });

  cache.del(`items/detail:${id}`);
  cache.delPrefix("items/list:");
  return NextResponse.json({ success: true, data: item });
}

export async function DELETE(req: NextRequest, ctx: Context) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const { id } = await ctx.params;
  const existing = await prisma.item.findFirst({ where: { id, userId: payload.userId } });
  if (!existing) return NextResponse.json({ success: false, error: "内容不存在" }, { status: 404 });

  await prisma.item.delete({ where: { id } });
  cache.del(`items/detail:${id}`);
  cache.delPrefix("items/list:");
  return NextResponse.json({ success: true, message: "删除成功" });
}
