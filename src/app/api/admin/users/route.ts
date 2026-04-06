import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: "无权限" }, { status: 403 });

  const url = req.nextUrl;
  const page = parseInt(url.searchParams.get("page") || "1");
  const pageSize = parseInt(url.searchParams.get("pageSize") || "20");
  const search = url.searchParams.get("search") || "";

  const where = search
    ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { email: { contains: search, mode: "insensitive" as const } }] }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      select: { id: true, email: true, name: true, avatar: true, role: true, provider: true, createdAt: true, _count: { select: { items: true, comments: true } } },
    }),
    prisma.user.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: { items: users, total, page, pageSize, totalPages: Math.ceil(total / pageSize) } });
}
