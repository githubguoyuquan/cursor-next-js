import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Context) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: true, data: { isFavorited: false } });

  const { id: itemId } = await ctx.params;
  const fav = await prisma.favorite.findUnique({ where: { userId_itemId: { userId: payload.userId, itemId } } });

  return NextResponse.json({ success: true, data: { isFavorited: !!fav } });
}

export async function POST(req: NextRequest, ctx: Context) {
  const payload = getUserFromRequest(req);
  if (!payload) return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });

  const { id: itemId } = await ctx.params;
  const existing = await prisma.favorite.findUnique({ where: { userId_itemId: { userId: payload.userId, itemId } } });

  if (existing) {
    await prisma.favorite.delete({ where: { userId_itemId: { userId: payload.userId, itemId } } });
    return NextResponse.json({ success: true, data: { isFavorited: false } });
  }

  await prisma.favorite.create({ data: { userId: payload.userId, itemId } });
  return NextResponse.json({ success: true, data: { isFavorited: true } });
}
