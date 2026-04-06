"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Chip, TextField, InputAdornment, TablePagination, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Alert, Tooltip, Avatar, Select, MenuItem,
  FormControl, InputLabel,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ListAltIcon from "@mui/icons-material/ListAlt";
import type { ItemData } from "@/types";

const statusMap: Record<string, { label: string; color: "default" | "warning" | "success" | "error"; bg: string; fg: string }> = {
  pending:  { label: "待审核", color: "warning", bg: "rgba(255,165,0,0.15)",  fg: "#ffa500" },
  active:   { label: "已发布", color: "success", bg: "rgba(43,166,64,0.15)",  fg: "#2ba640" },
  inactive: { label: "已下架", color: "error",   bg: "rgba(255,78,69,0.15)",  fg: "#ff4e45" },
};

function ItemsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<ItemData[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => {
      if (d.success && d.data.role === "admin") setIsAdmin(true);
    });
  }, []);

  const fetchItems = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page + 1), pageSize: String(pageSize) });
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    const endpoint = isAdmin ? `/api/admin/items?${params}` : `/api/items?${params}`;
    const res = await fetch(endpoint);
    const data = await res.json();
    if (data.success) { setItems(data.data.items); setTotal(data.data.total); }
  }, [page, pageSize, search, statusFilter, isAdmin]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) { setSuccess(`已更新为：${statusMap[status]?.label}`); fetchItems(); }
    else setError(data.error || "操作失败");
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const endpoint = isAdmin ? `/api/admin/items/${deleteId}` : `/api/items/${deleteId}`;
    const res = await fetch(endpoint, { method: "DELETE" });
    const data = await res.json();
    if (data.success) { setSuccess("删除成功"); fetchItems(); }
    else setError(data.error || "删除失败");
    setDeleteId(null);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ListAltIcon sx={{ color: "#9d7fff" }} />
          <Typography variant="h4" fontWeight={800}>内容管理</Typography>
          <Chip
            label={`${total} 条`}
            size="small"
            sx={{ bgcolor: "rgba(157,127,255,0.15)", color: "#9d7fff", fontWeight: 700, borderRadius: 1 }}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => router.push("/items/new")}
          sx={{ bgcolor: "#ff0000", "&:hover": { bgcolor: "#cc0000" }, borderRadius: 2 }}
        >
          新建内容
        </Button>
      </Box>

      {error   && <Alert severity="error"   sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}

      {/* Filters */}
      <Box sx={{ display: "flex", gap: 1.5, mb: 2.5, flexWrap: "wrap" }}>
        <TextField
          sx={{ flex: 1, minWidth: 220 }}
          placeholder="搜索标题或描述..."
          size="small"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: "#aaa", fontSize: 18 }} /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel sx={{ color: "#aaa" }}>状态</InputLabel>
          <Select
            value={statusFilter}
            label="状态"
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          >
            <MenuItem value="">全部</MenuItem>
            {Object.entries(statusMap).map(([val, { label }]) => (
              <MenuItem key={val} value={val}>{label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2, mb: 0 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 52 }}>封面</TableCell>
              <TableCell>标题</TableCell>
              {isAdmin && <TableCell>作者</TableCell>}
              <TableCell sx={{ width: 110 }}>互动</TableCell>
              <TableCell sx={{ width: 130 }}>状态</TableCell>
              <TableCell sx={{ width: 100 }}>发布时间</TableCell>
              <TableCell sx={{ width: 120 }} align="right">操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8, color: "#aaa" }}>
                  暂无数据
                </TableCell>
              </TableRow>
            ) : items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <Avatar
                    src={item.imageUrl || undefined}
                    variant="rounded"
                    sx={{ width: 36, height: 36, bgcolor: "#272727", fontSize: 14, color: "#aaa" }}
                  >
                    {item.title[0]}
                  </Avatar>
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    fontWeight={500}
                    sx={{ maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#f1f1f1" }}
                  >
                    {item.title}
                  </Typography>
                  {item.description && (
                    <Typography
                      variant="caption"
                      sx={{ color: "#aaa", display: "block", maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    >
                      {item.description}
                    </Typography>
                  )}
                </TableCell>
                {isAdmin && (
                  <TableCell>
                    <Typography variant="caption" sx={{ color: "#aaa" }}>
                      {item.user?.name || item.user?.email || "—"}
                    </Typography>
                  </TableCell>
                )}
                <TableCell>
                  <Typography variant="caption" sx={{ color: "#aaa" }}>
                    💬 {item._count?.comments ?? 0} &nbsp;❤️ {item._count?.favorites ?? 0}
                  </Typography>
                </TableCell>
                <TableCell>
                  {isAdmin ? (
                    <Select
                      size="small"
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      sx={{ minWidth: 90, height: 28, fontSize: "0.78rem" }}
                    >
                      {Object.entries(statusMap).map(([val, { label }]) => (
                        <MenuItem key={val} value={val} sx={{ fontSize: "0.8rem" }}>{label}</MenuItem>
                      ))}
                    </Select>
                  ) : (
                    <Chip
                      label={statusMap[item.status]?.label || item.status}
                      size="small"
                      sx={{
                        bgcolor: statusMap[item.status]?.bg || "rgba(255,255,255,0.1)",
                        color:   statusMap[item.status]?.fg || "#aaa",
                        fontWeight: 700, borderRadius: 1, height: 22,
                      }}
                    />
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="caption" sx={{ color: "#aaa" }}>
                    {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  {isAdmin && item.status === "pending" && (
                    <>
                      <Tooltip title="通过">
                        <IconButton size="small" onClick={() => handleStatusChange(item.id, "active")}
                          sx={{ color: "#2ba640", "&:hover": { bgcolor: "rgba(43,166,64,0.12)" } }}>
                          <CheckCircleIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="拒绝">
                        <IconButton size="small" onClick={() => handleStatusChange(item.id, "inactive")}
                          sx={{ color: "#ff4e45", "&:hover": { bgcolor: "rgba(255,78,69,0.12)" } }}>
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                  <Tooltip title="编辑">
                    <IconButton size="small" onClick={() => router.push(`/items/${item.id}`)}
                      sx={{ color: "#aaa", "&:hover": { color: "#f1f1f1" } }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="删除">
                    <IconButton size="small" onClick={() => setDeleteId(item.id)}
                      sx={{ color: "#aaa", "&:hover": { color: "#ff4e45", bgcolor: "rgba(255,78,69,0.1)" } }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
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
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage="每页"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        sx={{ borderTop: "1px solid #3f3f3f" }}
      />

      {/* Delete confirm */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>确认删除</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#aaa" }}>确定要删除这条记录吗？此操作不可撤销。</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} sx={{ color: "#aaa" }}>取消</Button>
          <Button onClick={handleDelete} variant="contained" sx={{ bgcolor: "#ff4e45", "&:hover": { bgcolor: "#cc3c35" } }}>删除</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default function ItemsPage() {
  return <Suspense><ItemsContent /></Suspense>;
}
