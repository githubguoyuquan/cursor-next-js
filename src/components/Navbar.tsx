"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Box, Typography, IconButton, Avatar, Menu, MenuItem,
  Tooltip, Divider, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Chip, Drawer, AppBar, Toolbar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PeopleIcon from "@mui/icons-material/People";
import LogoutIcon from "@mui/icons-material/Logout";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import type { UserInfo } from "@/types";

const SIDEBAR_W  = 220;
const TOPBAR_H   = 56;
const YT_BG      = "#0f0f0f";
const YT_SURFACE = "#212121";
const YT_BORDER  = "#3f3f3f";
const YT_TEXT    = "#f1f1f1";
const YT_SUB     = "#aaaaaa";
const YT_RED     = "#ff0000";
const YT_HOVER   = "rgba(255,255,255,0.08)";
const YT_ACTIVE  = "rgba(255,255,255,0.12)";

interface NavbarProps {
  user: UserInfo | null;
  onLogout: () => void;
}

const navItems = [
  { label: "仪表盘",  path: "/dashboard",    icon: <DashboardIcon /> },
  { label: "内容管理", path: "/items",         icon: <ListAltIcon /> },
  { label: "用户管理", path: "/admin/users",   icon: <PeopleIcon />, adminOnly: true },
];

function SidebarContent({
  user, pathname, onNav, onLogout, compact,
}: {
  user: UserInfo | null;
  pathname: string;
  onNav: (path: string) => void;
  onLogout: () => void;
  compact?: boolean;
}) {
  const visible = navItems.filter(i => !i.adminOnly || user?.role === "admin");

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: YT_BG, borderRight: `1px solid ${YT_BORDER}` }}>
      {/* Logo */}
      {!compact && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2.5, height: TOPBAR_H, flexShrink: 0 }}>
          <AdminPanelSettingsIcon sx={{ color: YT_RED, fontSize: 26 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: YT_TEXT, letterSpacing: "-0.5px" }}>
            Admin
            <Box component="span" sx={{ color: YT_RED }}>Hub</Box>
          </Typography>
        </Box>
      )}

      <Divider sx={{ borderColor: YT_BORDER }} />

      {/* Nav items */}
      <List sx={{ px: 1, pt: 1, flex: 1 }}>
        {visible.map((item) => {
          const active = pathname === item.path || pathname.startsWith(item.path + "/");
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => onNav(item.path)}
                sx={{
                  borderRadius: 2,
                  bgcolor: active ? YT_ACTIVE : "transparent",
                  color: active ? YT_TEXT : YT_SUB,
                  "&:hover": { bgcolor: YT_HOVER, color: YT_TEXT },
                  px: compact ? 1.5 : 2,
                  py: 1,
                  minHeight: 40,
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? YT_TEXT : YT_SUB }}>
                  {item.icon}
                </ListItemIcon>
                {!compact && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: "0.875rem", fontWeight: active ? 700 : 400 }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: YT_BORDER }} />

      {/* User area */}
      {user && (
        <Box sx={{ p: compact ? 1 : 2 }}>
          {!compact && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5, px: 0.5 }}>
              <Avatar src={user.avatar || undefined} sx={{ width: 32, height: 32, bgcolor: YT_RED, fontSize: 13 }}>
                {user.name?.[0] || user.email[0].toUpperCase()}
              </Avatar>
              <Box sx={{ overflow: "hidden", flex: 1 }}>
                <Typography variant="body2" fontWeight={600} sx={{ color: YT_TEXT, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.name || user.email}
                </Typography>
                <Chip
                  label={user.role === "admin" ? "管理员" : "用户"}
                  size="small"
                  sx={{
                    mt: 0.3, height: 16, fontSize: "0.65rem",
                    bgcolor: user.role === "admin" ? "rgba(255,0,0,0.2)" : "rgba(255,255,255,0.1)",
                    color: user.role === "admin" ? YT_RED : YT_SUB,
                    "& .MuiChip-label": { px: 0.75 },
                  }}
                />
              </Box>
            </Box>
          )}
          <Tooltip title="退出登录" placement="right">
            <ListItemButton
              onClick={onLogout}
              sx={{
                borderRadius: 2, color: YT_SUB, px: compact ? 1.5 : 2, py: 0.75,
                "&:hover": { bgcolor: YT_HOVER, color: "#ff4e45" },
                justifyContent: compact ? "center" : "flex-start",
              }}
            >
              <ListItemIcon sx={{ minWidth: compact ? "auto" : 36, color: "inherit" }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              {!compact && <ListItemText primary="退出登录" primaryTypographyProps={{ fontSize: "0.875rem" }} />}
            </ListItemButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: string) => {
    router.push(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* ── Mobile top bar ─────────────────────────────────────── */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { md: "none" },
          bgcolor: YT_BG,
          borderBottom: `1px solid ${YT_BORDER}`,
          zIndex: (t) => t.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: `${TOPBAR_H}px !important`, gap: 1 }}>
          <IconButton onClick={() => setMobileOpen(true)} sx={{ color: YT_TEXT }}>
            <MenuIcon />
          </IconButton>
          <AdminPanelSettingsIcon sx={{ color: YT_RED }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: YT_TEXT }}>
            Admin<Box component="span" sx={{ color: YT_RED }}>Hub</Box>
          </Typography>
          <Box sx={{ flex: 1 }} />
          {user && (
            <Avatar src={user.avatar || undefined} sx={{ width: 30, height: 30, bgcolor: YT_RED, fontSize: 12 }}>
              {user.name?.[0] || user.email[0].toUpperCase()}
            </Avatar>
          )}
        </Toolbar>
      </AppBar>

      {/* ── Mobile drawer ──────────────────────────────────────── */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: SIDEBAR_W, bgcolor: YT_BG, borderColor: YT_BORDER },
        }}
      >
        <SidebarContent user={user} pathname={pathname} onNav={handleNav} onLogout={onLogout} />
      </Drawer>

      {/* ── Desktop permanent sidebar ──────────────────────────── */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_W,
            bgcolor: YT_BG,
            borderColor: YT_BORDER,
            boxSizing: "border-box",
          },
        }}
      >
        <SidebarContent user={user} pathname={pathname} onNav={handleNav} onLogout={onLogout} />
      </Drawer>
    </>
  );
}
