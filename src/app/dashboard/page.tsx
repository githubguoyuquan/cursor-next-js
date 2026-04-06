"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Box, Typography, Card, Grid, Avatar, Chip, IconButton,
  CircularProgress, Tooltip, LinearProgress,
} from "@mui/material";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, Legend, BarChart, Bar,
} from "recharts";
import PeopleIcon from "@mui/icons-material/People";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PendingIcon from "@mui/icons-material/HourglassEmpty";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CommentIcon from "@mui/icons-material/Comment";
import FavoriteIcon from "@mui/icons-material/Favorite";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ArticleIcon from "@mui/icons-material/Article";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

interface TrendPoint { date: string; users: number; items: number; comments: number }
interface RecentUser  { id: string; name: string | null; email: string; avatar: string | null; createdAt: string; role: string }
interface RecentItem  { id: string; title: string; status: string; createdAt: string; user: { name: string | null; avatar: string | null }; _count: { comments: number; favorites: number } }

interface Stats {
  totalUsers: number; totalItems: number; pendingItems: number; activeItems: number;
  totalComments: number; totalFavorites: number;
  newUsersToday: number; newItemsToday: number;
  recentUsers: RecentUser[]; recentItems: RecentItem[];
  trend: TrendPoint[];
}

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  const raf = useRef<number>(0);
  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setVal(Math.round(p * target));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({
  label, value, icon, accent, todayDelta, onClick,
}: { label: string; value: number; icon: React.ReactNode; accent: string; todayDelta?: number; onClick?: () => void }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        position: "relative", overflow: "hidden", cursor: onClick ? "pointer" : "default",
        background: `linear-gradient(135deg, #1a1a1a 60%, ${accent}18)`,
        border: `1px solid ${accent}30`,
        transition: "transform 0.18s, box-shadow 0.18s",
        "&:hover": onClick ? { transform: "translateY(-3px)", boxShadow: `0 12px 32px ${accent}30` } : {},
      }}
    >
      {/* glow strip */}
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${accent}00, ${accent}, ${accent}00)` }} />

      {/* bg icon watermark */}
      <Box sx={{ position: "absolute", right: -10, bottom: -10, opacity: 0.05, fontSize: 100, color: accent, lineHeight: 1 }}>
        {icon}
      </Box>

      <Box sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: `${accent}20`, color: accent, display: "flex" }}>
            {icon}
          </Box>
          {todayDelta !== undefined && todayDelta > 0 && (
            <Chip
              label={`+${todayDelta} 今日`}
              size="small"
              sx={{ bgcolor: `${accent}18`, color: accent, fontWeight: 700, fontSize: "0.68rem", height: 20, borderRadius: 1 }}
            />
          )}
        </Box>
        <Typography sx={{ color: "#aaa", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.1em", mb: 0.5, fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography sx={{ fontSize: "2rem", fontWeight: 800, color: accent, lineHeight: 1 }}>
          <Counter target={value} />
        </Typography>
      </Box>
    </Card>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; color: string }> = {
  active:   { label: "已发布", color: "#2ba640" },
  pending:  { label: "待审核", color: "#ffa500" },
  inactive: { label: "已下架", color: "#717171" },
};

// ── Custom recharts tooltip ───────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: "#1e1e1e", border: "1px solid #3f3f3f", borderRadius: 1.5, p: 1.5, minWidth: 130 }}>
      <Typography sx={{ color: "#aaa", fontSize: "0.72rem", mb: 0.75 }}>{label}</Typography>
      {payload.map(p => (
        <Box key={p.name} sx={{ display: "flex", justifyContent: "space-between", gap: 2, mb: 0.25 }}>
          <Typography sx={{ color: p.color, fontSize: "0.78rem" }}>{p.name}</Typography>
          <Typography sx={{ color: "#f1f1f1", fontSize: "0.78rem", fontWeight: 700 }}>{p.value}</Typography>
        </Box>
      ))}
    </Box>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats]     = useState<Stats | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeChart, setActiveChart] = useState<"area" | "bar">("area");

  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    const me = await fetch("/api/auth/me").then(r => r.json());
    if (me.success && me.data.role === "admin") {
      setIsAdmin(true);
      const s = await fetch("/api/admin/stats").then(r => r.json());
      if (s.success) setStats(s.data);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  // ── Not ready ──
  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
      <CircularProgress sx={{ color: "#ff0000" }} />
    </Box>
  );

  if (!isAdmin) return (
    <Card sx={{ p: 5, textAlign: "center", bgcolor: "#1a1a1a" }}>
      <Typography color="text.secondary">你没有管理员权限，请联系超级管理员提升权限</Typography>
    </Card>
  );

  const s = stats!;

  // Compute publish rate
  const publishRate = s.totalItems > 0 ? Math.round((s.activeItems / s.totalItems) * 100) : 0;
  const engagementPerItem = s.activeItems > 0
    ? ((s.totalComments + s.totalFavorites) / s.activeItems).toFixed(1)
    : "0";

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ p: 1, bgcolor: "rgba(255,0,0,0.15)", borderRadius: 2, display: "flex" }}>
            <TrendingUpIcon sx={{ color: "#ff0000", fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1 }}>数据概览</Typography>
            <Typography variant="caption" sx={{ color: "#717171" }}>实时平台运营数据</Typography>
          </Box>
          <Chip label="管理员" size="small" sx={{ bgcolor: "rgba(255,0,0,0.15)", color: "#ff0000", fontWeight: 700, borderRadius: 1 }} />
        </Box>
        <Tooltip title="刷新数据">
          <IconButton onClick={() => load(true)} disabled={refreshing} sx={{ color: "#aaa", "&:hover": { color: "#fff" } }}>
            <RefreshIcon sx={{ animation: refreshing ? "spin 1s linear infinite" : "none", "@keyframes spin": { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } } }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── Stat cards ── */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: "注册用户",  value: s.totalUsers,     icon: <PeopleIcon />,       accent: "#3ea6ff", todayDelta: s.newUsersToday,  action: () => router.push("/admin/users") },
          { label: "全部内容",  value: s.totalItems,     icon: <ListAltIcon />,      accent: "#9d7fff", todayDelta: s.newItemsToday,  action: () => router.push("/items") },
          { label: "待审核",    value: s.pendingItems,   icon: <PendingIcon />,      accent: "#ffa500", todayDelta: undefined,         action: () => router.push("/items?status=pending") },
          { label: "已发布",    value: s.activeItems,    icon: <CheckCircleIcon />,  accent: "#2ba640", todayDelta: undefined,         action: undefined },
          { label: "评论数",    value: s.totalComments,  icon: <CommentIcon />,      accent: "#06b6d4", todayDelta: undefined,         action: undefined },
          { label: "收藏数",    value: s.totalFavorites, icon: <FavoriteIcon />,     accent: "#ff4081", todayDelta: undefined,         action: undefined },
        ].map(c => (
          <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={c.label}>
            <StatCard label={c.label} value={c.value} icon={c.icon} accent={c.accent} todayDelta={c.todayDelta} onClick={c.action} />
          </Grid>
        ))}
      </Grid>

      {/* ── KPI strips ── */}
      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 2.5, background: "linear-gradient(135deg, #1a1a1a, #161616)", border: "1px solid #2a2a2a" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography sx={{ color: "#aaa", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>发布率</Typography>
              <Typography sx={{ color: "#2ba640", fontWeight: 800 }}>{publishRate}%</Typography>
            </Box>
            <LinearProgress variant="determinate" value={publishRate}
              sx={{ height: 6, borderRadius: 3, bgcolor: "#2a2a2a", "& .MuiLinearProgress-bar": { bgcolor: "#2ba640", borderRadius: 3 } }} />
            <Typography sx={{ color: "#717171", fontSize: "0.7rem", mt: 0.75 }}>
              {s.activeItems} / {s.totalItems} 已发布
            </Typography>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 2.5, background: "linear-gradient(135deg, #1a1a1a, #161616)", border: "1px solid #2a2a2a" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography sx={{ color: "#aaa", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>互动密度</Typography>
              <Typography sx={{ color: "#06b6d4", fontWeight: 800 }}>{engagementPerItem}</Typography>
            </Box>
            <LinearProgress variant="determinate" value={Math.min(parseFloat(engagementPerItem) * 10, 100)}
              sx={{ height: 6, borderRadius: 3, bgcolor: "#2a2a2a", "& .MuiLinearProgress-bar": { bgcolor: "#06b6d4", borderRadius: 3 } }} />
            <Typography sx={{ color: "#717171", fontSize: "0.7rem", mt: 0.75 }}>
              平均每条内容 {engagementPerItem} 次互动（评论 + 收藏）
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* ── Trend chart ── */}
      <Card sx={{ mb: 3, p: 2.5, background: "linear-gradient(135deg, #1a1a1a, #141414)", border: "1px solid #2a2a2a" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
          <Typography fontWeight={700} sx={{ fontSize: "0.9rem" }}>7 天趋势</Typography>
          <Box sx={{ display: "flex", gap: 0.75 }}>
            {(["area", "bar"] as const).map(t => (
              <Chip
                key={t}
                label={t === "area" ? "面积图" : "柱状图"}
                size="small"
                onClick={() => setActiveChart(t)}
                sx={{
                  cursor: "pointer", fontSize: "0.72rem", height: 24,
                  bgcolor: activeChart === t ? "rgba(255,0,0,0.2)" : "#2a2a2a",
                  color: activeChart === t ? "#ff0000" : "#aaa",
                  border: `1px solid ${activeChart === t ? "#ff000050" : "#3f3f3f"}`,
                  "&:hover": { bgcolor: activeChart === t ? "rgba(255,0,0,0.3)" : "#3a3a3a" },
                }}
              />
            ))}
          </Box>
        </Box>
        <ResponsiveContainer width="100%" height={220}>
          {activeChart === "area" ? (
            <AreaChart data={s.trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3ea6ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3ea6ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gItems" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9d7fff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9d7fff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gComments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="date" tick={{ fill: "#717171", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#717171", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <RTooltip content={<ChartTooltip />} />
              <Legend formatter={(v) => <span style={{ color: "#aaa", fontSize: 12 }}>{v}</span>} />
              <Area type="monotone" dataKey="users"    name="用户"  stroke="#3ea6ff" strokeWidth={2} fill="url(#gUsers)"    dot={false} activeDot={{ r: 4, fill: "#3ea6ff" }} />
              <Area type="monotone" dataKey="items"    name="内容"  stroke="#9d7fff" strokeWidth={2} fill="url(#gItems)"    dot={false} activeDot={{ r: 4, fill: "#9d7fff" }} />
              <Area type="monotone" dataKey="comments" name="评论"  stroke="#06b6d4" strokeWidth={2} fill="url(#gComments)" dot={false} activeDot={{ r: 4, fill: "#06b6d4" }} />
            </AreaChart>
          ) : (
            <BarChart data={s.trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="date" tick={{ fill: "#717171", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#717171", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <RTooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Legend formatter={(v) => <span style={{ color: "#aaa", fontSize: 12 }}>{v}</span>} />
              <Bar dataKey="users"    name="用户"  fill="#3ea6ff" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Bar dataKey="items"    name="内容"  fill="#9d7fff" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Bar dataKey="comments" name="评论"  fill="#06b6d4" radius={[3, 3, 0, 0]} maxBarSize={20} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </Card>

      {/* ── Bottom panels ── */}
      <Grid container spacing={2}>
        {/* Recent users */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ p: 2.5, height: "100%", background: "linear-gradient(135deg, #1a1a1a, #141414)", border: "1px solid #2a2a2a" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <PersonAddIcon sx={{ color: "#3ea6ff", fontSize: 18 }} />
                <Typography fontWeight={700} sx={{ fontSize: "0.9rem" }}>最新用户</Typography>
              </Box>
              <IconButton size="small" onClick={() => router.push("/admin/users")} sx={{ color: "#717171", "&:hover": { color: "#fff" } }}>
                <ArrowForwardIcon fontSize="small" />
              </IconButton>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
              {s.recentUsers.map(u => (
                <Box key={u.id} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1, borderRadius: 1.5, "&:hover": { bgcolor: "#252525" }, transition: "background 0.15s" }}>
                  <Avatar src={u.avatar || undefined} sx={{ width: 34, height: 34, fontSize: 13, bgcolor: "#3ea6ff30", color: "#3ea6ff" }}>
                    {u.name?.[0] || u.email[0].toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#f1f1f1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {u.name || u.email}
                    </Typography>
                    <Typography sx={{ fontSize: "0.7rem", color: "#717171" }}>
                      {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                    </Typography>
                  </Box>
                  {u.role === "admin" && (
                    <Chip label="管理员" size="small" sx={{ bgcolor: "rgba(255,0,0,0.15)", color: "#ff0000", fontSize: "0.65rem", height: 18, borderRadius: 1 }} />
                  )}
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>

        {/* Recent items */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={{ p: 2.5, height: "100%", background: "linear-gradient(135deg, #1a1a1a, #141414)", border: "1px solid #2a2a2a" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <ArticleIcon sx={{ color: "#9d7fff", fontSize: 18 }} />
                <Typography fontWeight={700} sx={{ fontSize: "0.9rem" }}>最新内容</Typography>
              </Box>
              <IconButton size="small" onClick={() => router.push("/items")} sx={{ color: "#717171", "&:hover": { color: "#fff" } }}>
                <ArrowForwardIcon fontSize="small" />
              </IconButton>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
              {s.recentItems.map(item => {
                const st = STATUS_MAP[item.status] ?? { label: item.status, color: "#717171" };
                return (
                  <Box
                    key={item.id}
                    onClick={() => router.push(`/items?id=${item.id}`)}
                    sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1, borderRadius: 1.5, cursor: "pointer", "&:hover": { bgcolor: "#252525" }, transition: "background 0.15s" }}
                  >
                    <Avatar src={item.user.avatar || undefined} sx={{ width: 28, height: 28, fontSize: 11, bgcolor: "#9d7fff30", color: "#9d7fff" }}>
                      {item.user.name?.[0] || "U"}
                    </Avatar>
                    <Typography sx={{ flex: 1, fontSize: "0.8rem", color: "#e0e0e0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.title}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <CommentIcon sx={{ fontSize: 11, color: "#717171" }} />
                      <Typography sx={{ fontSize: "0.7rem", color: "#717171", minWidth: 16 }}>{item._count.comments}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <FavoriteIcon sx={{ fontSize: 11, color: "#ff4081", opacity: 0.7 }} />
                      <Typography sx={{ fontSize: "0.7rem", color: "#717171", minWidth: 16 }}>{item._count.favorites}</Typography>
                    </Box>
                    <Chip
                      label={st.label}
                      size="small"
                      sx={{ bgcolor: `${st.color}18`, color: st.color, fontSize: "0.65rem", height: 18, borderRadius: 1, minWidth: 52, justifyContent: "center" }}
                    />
                  </Box>
                );
              })}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
