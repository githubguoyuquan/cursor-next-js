import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { cache, TTL } from "@/lib/cache";

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const data = await cache.get("admin:stats", async () => {
    const today = daysAgo(0);

    const [
      totalUsers, totalItems, pendingItems, activeItems, totalComments, totalFavorites,
      newUsersToday, newItemsToday,
      recentUsers, recentItems,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.item.count(),
      prisma.item.count({ where: { status: "pending" } }),
      prisma.item.count({ where: { status: "active" } }),
      prisma.comment.count(),
      prisma.favorite.count(),
      prisma.user.count({ where: { createdAt: { gte: today } } }),
      prisma.item.count({ where: { createdAt: { gte: today } } }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, email: true, avatar: true, createdAt: true, role: true },
      }),
      prisma.item.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true, title: true, status: true, createdAt: true,
          user: { select: { name: true, avatar: true } },
          _count: { select: { comments: true, favorites: true } },
        },
      }),
    ]);

    // 7-day daily trend: users + items created per day
    const trend: { date: string; users: number; items: number; comments: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const from = daysAgo(i);
      const to = new Date(from); to.setDate(to.getDate() + 1);
      const [u, it, c] = await Promise.all([
        prisma.user.count({ where: { createdAt: { gte: from, lt: to } } }),
        prisma.item.count({ where: { createdAt: { gte: from, lt: to } } }),
        prisma.comment.count({ where: { createdAt: { gte: from, lt: to } } }),
      ]);
      trend.push({
        date: from.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" }),
        users: u, items: it, comments: c,
      });
    }

    return {
      totalUsers, totalItems, pendingItems, activeItems, totalComments, totalFavorites,
      newUsersToday, newItemsToday,
      recentUsers, recentItems,
      trend,
    };
  }, TTL.STATS);

  const res = NextResponse.json({ success: true, data });
  res.headers.set("Cache-Control", "private, max-age=10, stale-while-revalidate=20");
  return res;
}
