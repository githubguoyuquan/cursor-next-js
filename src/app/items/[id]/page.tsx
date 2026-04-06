"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Breadcrumbs,
  Link as MuiLink,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";
import FileUpload from "@/components/FileUpload";

export default function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [imageUrl, setImageUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/items/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const item = data.data;
          setTitle(item.title);
          setDescription(item.description || "");
          setStatus(item.status);
          setImageUrl(item.imageUrl || "");
          setFileUrl(item.fileUrl || "");
        } else {
          setError(data.error || "记录不存在");
        }
      })
      .catch(() => setError("加载失败"))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, status, imageUrl, fileUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("保存成功");
      } else {
        setError(data.error || "更新失败");
      }
    } catch {
      setError("网络错误");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink component={Link} href="/items" underline="hover" color="inherit">
          数据管理
        </MuiLink>
        <Typography color="text.primary">编辑</Typography>
      </Breadcrumbs>

      <Box sx={{ display: "flex", alignItems: "center", mb: 3, gap: 1 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()} size="small">
          返回
        </Button>
        <Typography variant="h4" fontWeight={700}>
          编辑记录
        </Typography>
      </Box>

      <Card>
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="描述"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              margin="normal"
              multiline
              rows={3}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>状态</InputLabel>
              <Select value={status} label="状态" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="active">启用</MenuItem>
                <MenuItem value="inactive">停用</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="subtitle2" mt={2} mb={1}>
              图片
            </Typography>
            <ImageUpload value={imageUrl} onChange={setImageUrl} />

            <Typography variant="subtitle2" mt={2} mb={1}>
              附件
            </Typography>
            <FileUpload value={fileUrl} onChange={setFileUrl} />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} /> : <SaveIcon />}
              sx={{ mt: 3 }}
            >
              {loading ? "保存中..." : "保存修改"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
