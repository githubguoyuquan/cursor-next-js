"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, TextField, InputAdornment, TablePagination, Avatar, Select, MenuItem,
  Alert,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PersonIcon from "@mui/icons-material/Person";
import PeopleIcon from "@mui/icons-material/People";
import AuthGuard from "@/components/AuthGuard";

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  role: string;
  provider: string;
  createdAt: string;
  _count: { items: number; comments: number };
}

function UsersContent() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page + 1), pageSize: String(pageSize) });
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    if (data.success) { setUsers(data.data.items); setTotal(data.data.total); }
  }, [page, pageSize, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (userId: string, role: string) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    if (data.success) { setSuccess("角色已更新"); fetchUsers(); }
    else setError(data.error || "操作失败");
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <PeopleIcon sx={{ color: "#3ea6ff" }} />
        <Typography variant="h4" fontWeight={800}>用户管理</Typography>
        <Chip
          label={`${total} 人`}
          size="small"
          sx={{ bgcolor: "rgba(62,166,255,0.15)", color: "#3ea6ff", fontWeight: 700, borderRadius: 1 }}
        />
      </Box>

      {error   && <Alert severity="error"   sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}

      {/* Search */}
      <TextField
        fullWidth
        size="small"
        placeholder="搜索用户名或邮箱..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(0); }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "#aaa", fontSize: 18 }} />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2.5, maxWidth: 400 }}
      />

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>用户</TableCell>
              <TableCell>邮箱</TableCell>
              <TableCell sx={{ width: 90 }}>登录方式</TableCell>
              <TableCell sx={{ width: 110 }}>内容 / 评论</TableCell>
              <TableCell sx={{ width: 100 }}>注册时间</TableCell>
              <TableCell sx={{ width: 120 }}>角色</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar
                      src={user.avatar || undefined}
                      sx={{ width: 32, height: 32, bgcolor: user.role === "admin" ? "rgba(255,0,0,0.3)" : "#272727", fontSize: 13, color: "#f1f1f1" }}
                    >
                      {user.name?.[0] || user.email[0].toUpperCase()}
                    </Avatar>
                    <Typography variant="body2" fontWeight={500} sx={{ color: "#f1f1f1" }}>
                      {user.name || <Box component="span" sx={{ color: "#aaa" }}>—</Box>}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" sx={{ color: "#aaa" }}>{user.email}</Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.provider === "wechat" ? "微信" : "邮箱"}
                    size="small"
                    sx={{
                      bgcolor: user.provider === "wechat" ? "rgba(7,193,96,0.15)" : "rgba(255,255,255,0.08)",
                      color:   user.provider === "wechat" ? "#07c160" : "#aaa",
                      borderRadius: 1, height: 20, fontWeight: 600,
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="caption" sx={{ color: "#aaa" }}>
                    {user._count.items} 内容 &nbsp;/ {user._count.comments} 评论
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" sx={{ color: "#aaa" }}>
                    {new Date(user.createdAt).toLocaleDateString("zh-CN")}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Select
                    size="small"
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    sx={{
                      minWidth: 100, height: 28, fontSize: "0.78rem",
                      color: user.role === "admin" ? "#ff0000" : "#f1f1f1",
                    }}
                  >
                    <MenuItem value="user">
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, fontSize: "0.8rem" }}>
                        <PersonIcon sx={{ fontSize: 15, color: "#aaa" }} /> 用户
                      </Box>
                    </MenuItem>
                    <MenuItem value="admin">
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, fontSize: "0.8rem" }}>
                        <AdminPanelSettingsIcon sx={{ fontSize: 15, color: "#ff0000" }} />
                        <Box component="span" sx={{ color: "#ff0000" }}>管理员</Box>
                      </Box>
                    </MenuItem>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(0); }}
        rowsPerPageOptions={[10, 20, 50]}
        labelRowsPerPage="每页"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        sx={{ borderTop: "1px solid #3f3f3f" }}
      />
    </Box>
  );
}

export default function UsersPage() {
  return <AuthGuard adminOnly><UsersContent /></AuthGuard>;
}
