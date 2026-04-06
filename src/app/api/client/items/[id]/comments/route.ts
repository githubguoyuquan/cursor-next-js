import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { cache, TTL } from "@/lib/cache";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Context) {
  const { id: itemId } = await ctx.params;
  const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
  const pageSize = parseInt(req.nextUrl.searchParams.get("pageSize") || "20");

  const cacheKey = `comments:${itemId}:${page}:${pageSize}`;
  const result = await cache.get(cacheKey, async () => {
    const [items, total] = await Promise.all([
      prisma.comment.findMany({
        where: { itemId },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, avatar: true } } },
      }),
      prisma.comment.count({ where: { itemId } }),
    ]);
    return { items, total, page, pageSize };
  }, TTL.COMMENTS);

  const res = NextResponse.json({ success: true, data: result });
  res.headers.set("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");
  return res;
}

export async function POST(req: NextRequest, ctx: Context) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const { id: itemId } = await ctx.params;
  const { content } = await req.json();
  if (!content?.trim()) return NextResponse.json({ success: false, error: "评论内容不能为空" }, { status: 400 });

  const item = await prisma.item.findFirst({ where: { id: itemId, status: "active" } });
  if (!item) return NextResponse.json({ success: false, error: "内容不存在" }, { status: 404 });

  const comment = await prisma.comment.create({
    data: { content: content.trim(), userId: payload.userId, itemId },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  });

  cache.delPrefix(`comments:${itemId}:`);  // invalidate comment pages for this item
  cache.del(`items/detail:${itemId}`);     // refresh _count.comments
  return NextResponse.json({ success: true, data: comment }, { status: 201 });
}
