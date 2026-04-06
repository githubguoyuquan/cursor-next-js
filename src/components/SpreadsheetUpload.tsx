"use client";

import { useState, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Chip,
  TablePagination,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import TableChartIcon from "@mui/icons-material/TableChart";

interface SheetData {
  sheetName: string;
  headers: string[];
  rows: Record<string, unknown>[];
  totalRows: number;
}

interface SpreadsheetResult {
  filename: string;
  sheets: SheetData[];
  totalSheets: number;
}

export default function SpreadsheetUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SpreadsheetResult | null>(null);
  const [activeSheet, setActiveSheet] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setError("");
    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload/spreadsheet", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setResult(data.data);
        setActiveSheet(0);
        setPage(0);
      } else {
        setError(data.error || "解析失败");
      }
    } catch {
      setError("上传失败，请检查网络");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const currentSheet = result?.sheets[activeSheet];

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          hidden
          onChange={handleFileChange}
        />
        <Button
          variant="outlined"
          startIcon={uploading ? <CircularProgress size={18} /> : <UploadFileIcon />}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "解析中..." : "上传电子表格"}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
          支持 .xlsx、.xls、.csv 格式
        </Typography>
      </Box>

      {result && currentSheet && (
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
            <TableChartIcon color="primary" />
            <Typography variant="subtitle1" fontWeight={600}>
              {result.filename}
            </Typography>
            <Chip label={`${result.totalSheets} 个工作表`} size="small" />
          </Box>

          {result.sheets.length > 1 && (
            <Tabs
              value={activeSheet}
              onChange={(_, v) => {
                setActiveSheet(v);
                setPage(0);
              }}
              sx={{ mb: 2 }}
            >
              {result.sheets.map((s, i) => (
                <Tab key={i} label={`${s.sheetName} (${s.totalRows})`} />
              ))}
            </Tabs>
          )}

          <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, bgcolor: "grey.100" }}>#</TableCell>
                  {currentSheet.headers.map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, bgcolor: "grey.100", whiteSpace: "nowrap" }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {currentSheet.rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row, i) => (
                    <TableRow key={i} hover>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {page * rowsPerPage + i + 1}
                      </TableCell>
                      {currentSheet.headers.map((h) => (
                        <TableCell key={h} sx={{ whiteSpace: "nowrap", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {row[h] != null ? String(row[h]) : ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={currentSheet.totalRows}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50, 100]}
            labelRowsPerPage="每页行数"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} / 共 ${count} 条`
            }
          />
        </Box>
      )}
    </Box>
  );
}
