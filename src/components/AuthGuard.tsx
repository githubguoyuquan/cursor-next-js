"use client";

import { useEffect, useState, ReactNode, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import Navbar from "./Navbar";
import type { UserInfo } from "@/types";

const SIDEBAR_W = 220;

interface AuthGuardProps {
  children: ReactNode;
  adminOnly?: boolean;
}

export default function AuthGuard({ children, adminOnly = false }: AuthGuardProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (adminOnly && data.data.role !== "admin") {
            router.replace("/dashboard");
          } else {
            setUser(data.data);
          }
        } else {
          router.replace("/login");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router, adminOnly]);

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/me", { method: "POST" });
    router.replace("/login");
  }, [router]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", bgcolor: "#0f0f0f" }}>
        <CircularProgress sx={{ color: "#ff0000" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#0f0f0f" }}>
      <Navbar user={user} onLogout={handleLogout} />
      {/* main content shifted right of sidebar, down on mobile for top bar */}
      <Box
        component="main"
        sx={{
          flex: 1,
          ml: { xs: 0, md: `${SIDEBAR_W}px` },
          mt: { xs: "56px", md: 0 },
          p: { xs: 2, md: 3 },
          minHeight: "100vh",
          overflow: "auto",
          bgcolor: "#0f0f0f",
        }}
      >
        <Box sx={{ maxWidth: 1400, mx: "auto" }}>{children}</Box>
      </Box>
    </Box>
  );
}
