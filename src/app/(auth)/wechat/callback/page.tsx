"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, CircularProgress, Typography } from "@mui/material";
import { Suspense } from "react";

function WechatCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  useEffect(() => {
    if (error) {
      setTimeout(() => router.replace("/login?error=" + error), 2000);
    }
  }, [error, router]);

  if (error) {
    return (
      <Box sx={{ textAlign: "center" }}>
        <Typography color="error" mb={2}>
          微信登录失败: {error}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          正在返回登录页面...
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <CircularProgress sx={{ mb: 2 }} />
      <Typography>微信登录处理中...</Typography>
    </>
  );
}

export default function WechatCallbackPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Suspense>
        <WechatCallbackContent />
      </Suspense>
    </Box>
  );
}
