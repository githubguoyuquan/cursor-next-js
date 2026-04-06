"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Divider,
  Link as MuiLink,
  CircularProgress,
} from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        router.push("/dashboard");
      } else {
        setError(data.error || "登录失败");
      }
    } catch {
      setError("网络错误，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  const handleWechatLogin = async () => {
    try {
      const res = await fetch("/api/auth/wechat");
      const data = await res.json();
      if (data.success) {
        window.location.href = data.data.url;
      }
    } catch {
      setError("获取微信登录链接失败");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 420, width: "100%", p: 1 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={700} textAlign="center" mb={1}>
            用户登录
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={3}>
            登录到管理系统
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="邮箱"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="密码"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="current-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} /> : <LoginIcon />}
              sx={{ mt: 2 }}
            >
              {loading ? "登录中..." : "登录"}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" color="text.secondary">
              其他登录方式
            </Typography>
          </Divider>

          <Button
            fullWidth
            variant="outlined"
            onClick={handleWechatLogin}
            sx={{
              color: "#07c160",
              borderColor: "#07c160",
              "&:hover": { borderColor: "#06ae56", bgcolor: "rgba(7,193,96,0.04)" },
            }}
          >
            微信登录
          </Button>

          <Typography variant="body2" textAlign="center" mt={3}>
            还没有账号？{" "}
            <MuiLink component={Link} href="/register" fontWeight={600}>
              立即注册
            </MuiLink>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
