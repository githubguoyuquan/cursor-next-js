"use client";

import { useState, useRef, useCallback } from "react";
import {
  Box,
  Button,
  Typography,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";

interface FileUploadProps {
  value?: string;
  onChange: (url: string) => void;
  accept?: string;
  maxSizeMB?: number;
}

export default function FileUpload({
  value,
  onChange,
  accept,
  maxSizeMB = 10,
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      setError("");
      setUploading(true);
      setFileName(file.name);

      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          onChange(data.data.url);
        } else {
          setError(data.error || "上传失败");
          setFileName("");
        }
      } catch {
        setError("上传失败，请检查网络");
        setFileName("");
      } finally {
        setUploading(false);
      }
    },
    [onChange]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={handleFileChange}
      />
      {value || fileName ? (
        <Chip
          icon={<InsertDriveFileIcon />}
          label={fileName || "已上传文件"}
          onDelete={() => {
            onChange("");
            setFileName("");
            if (inputRef.current) inputRef.current.value = "";
          }}
          color="primary"
          variant="outlined"
          sx={{ maxWidth: "100%" }}
        />
      ) : (
        <Button
          variant="outlined"
          startIcon={uploading ? <CircularProgress size={18} /> : <CloudUploadIcon />}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "上传中..." : `选择文件（最大 ${maxSizeMB}MB）`}
        </Button>
      )}
    </Box>
  );
}
