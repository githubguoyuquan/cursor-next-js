import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { cache, TTL } from "@/lib/cache";

async function queryItems(where: Record<string, unknown>, page: number, pageSize: number) {
  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true, favorites: true } },
      },
    }),
    prisma.item.count({ where }),
  ]);
  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const page = parseInt(url.searchParams.get("page") || "1");
  const pageSize = parseInt(url.searchParams.get("pageSize") || "12");
  const search = url.searchParams.get("search") || "";
  const mine = url.searchParams.get("mine") === "1";

  const payload = mine ? getUserFromRequest(req) : null;

  const where: Record<string, unknown> = mine && payload
    ? { userId: payload.userId }
    : { status: "active" };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  // Public list is cached in-process; private (mine=1) always bypasses cache
  const cacheKey = mine ? null : `items/list:${page}:${pageSize}:${search}`;

  const result = await (cacheKey
    ? cache.get(cacheKey, () => queryItems(where, page, pageSize), TTL.ITEM_LIST)
    : queryItems(where, page, pageSize));

  const res = NextResponse.json({ success: true, data: result });
  res.headers.set(
    "Cache-Control",
    mine ? "private, no-store" : "public, s-maxage=30, stale-while-revalidate=60"
  );
  return res;
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });
  }

  try {
    const { title, description, imageUrl, fileUrl } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ success: false, error: "标题不能为空" }, { status: 400 });
    }

    const item = await prisma.item.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        imageUrl: imageUrl || null,
        fileUrl: fileUrl || null,
        status: "pending", // 用户发布默认待审核
        userId: payload.userId,
      },
    });

    cache.delPrefix("items/"); // invalidate list cache
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error("Create item error:", error);
    return NextResponse.json({ success: false, error: "发布失败" }, { status: 500 });
  }
}
