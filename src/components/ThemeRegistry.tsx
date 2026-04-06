"use client";

import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import { zhCN } from "@mui/material/locale";
import { ReactNode } from "react";

// YouTube dark palette
const YT_BG       = "#0f0f0f";
const YT_SURFACE  = "#212121";
const YT_SURFACE2 = "#272727";
const YT_BORDER   = "#3f3f3f";
const YT_TEXT     = "#f1f1f1";
const YT_SUBTEXT  = "#aaaaaa";
const YT_RED      = "#ff0000";

const theme = createTheme(
  {
    palette: {
      mode: "dark",
      primary:    { main: YT_RED, contrastText: "#fff" },
      secondary:  { main: "#3ea6ff" },
      error:      { main: "#ff4e45" },
      warning:    { main: "#ffa500" },
      success:    { main: "#2ba640" },
      background: { default: YT_BG, paper: YT_SURFACE },
      text:       { primary: YT_TEXT, secondary: YT_SUBTEXT },
      divider:    YT_BORDER,
    },
    typography: {
      fontFamily: '"Roboto", "Inter", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700, color: YT_TEXT },
      h5: { fontWeight: 700, color: YT_TEXT },
      h6: { fontWeight: 600, color: YT_TEXT },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: YT_BG, color: YT_TEXT },
          "*::-webkit-scrollbar":       { width: 6, height: 6 },
          "*::-webkit-scrollbar-track": { background: "transparent" },
          "*::-webkit-scrollbar-thumb": { background: YT_BORDER, borderRadius: 3 },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: "none", fontWeight: 600, borderRadius: 20 },
          containedPrimary: { backgroundColor: YT_RED, "&:hover": { backgroundColor: "#cc0000" } },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: YT_SURFACE,
            backgroundImage: "none",
            border: `1px solid ${YT_BORDER}`,
            boxShadow: "none",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: YT_SURFACE,
            backgroundImage: "none",
            border: `1px solid ${YT_BORDER}`,
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: { root: { backgroundColor: YT_SURFACE, backgroundImage: "none" } },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-head": {
              backgroundColor: YT_SURFACE2,
              color: YT_SUBTEXT,
              fontWeight: 600,
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              borderBottom: `1px solid ${YT_BORDER}`,
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&:hover": { backgroundColor: "rgba(255,255,255,0.04)" },
            "& .MuiTableCell-root": { borderColor: YT_BORDER },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: { root: { borderColor: YT_BORDER, color: YT_TEXT } },
      },
      MuiTablePagination: {
        styleOverrides: { root: { color: YT_SUBTEXT, borderTop: `1px solid ${YT_BORDER}` } },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              backgroundColor: YT_SURFACE2,
              "& fieldset":          { borderColor: YT_BORDER },
              "&:hover fieldset":    { borderColor: "#717171" },
              "&.Mui-focused fieldset": { borderColor: "#3ea6ff" },
            },
            "& .MuiInputBase-input": { color: YT_TEXT },
            "& .MuiInputLabel-root": { color: YT_SUBTEXT },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: { backgroundColor: YT_SURFACE2 },
          icon:  { color: YT_SUBTEXT },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { backgroundColor: YT_SURFACE2, border: `1px solid ${YT_BORDER}` },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: YT_TEXT,
            "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
            "&.Mui-selected": { backgroundColor: "rgba(255,255,255,0.12)" },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { backgroundColor: YT_SURFACE2, border: `1px solid ${YT_BORDER}` },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { border: `1px solid ${YT_BORDER}` },
          standardError:   { backgroundColor: "rgba(255,78,69,0.12)" },
          standardSuccess: { backgroundColor: "rgba(43,166,64,0.12)" },
          standardWarning: { backgroundColor: "rgba(255,165,0,0.12)" },
          standardInfo:    { backgroundColor: "rgba(62,166,255,0.12)" },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 4, fontWeight: 600, fontSize: "0.72rem" },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: YT_SURFACE2, border: `1px solid ${YT_BORDER}`, color: YT_TEXT, fontSize: "0.75rem" },
        },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { backgroundColor: YT_BORDER } },
      },
      MuiDivider: {
        styleOverrides: { root: { borderColor: YT_BORDER } },
      },
    },
  },
  zhCN
);

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
