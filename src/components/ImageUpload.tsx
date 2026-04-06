"use client";

import { useState, useRef, useCallback } from "react";
import {
  Box,
  Button,
  Typography,
  IconButton,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import Image from "next/image";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
}

export default function ImageUpload({ value, onChange }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string>(value || "");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      setError("");
      setUploading(true);

      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload/image", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          setPreview(data.data.url);
          onChange(data.data.url);
        } else {
          setError(data.error || "上传失败");
          setPreview("");
        }
      } catch {
        setError("上传失败，请检查网络");
        setPreview("");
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) handleUpload(file);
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
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
      {preview ? (
        <Box sx={{ position: "relative", display: "inline-block" }}>
          <Image
            src={preview}
            alt="预览"
            width={200}
            height={200}
            style={{ borderRadius: 8, objectFit: "cover" }}
            unoptimized={preview.startsWith("data:")}
          />
          <IconButton
            size="small"
            sx={{
              position: "absolute",
              top: 4,
              right: 4,
              bgcolor: "rgba(0,0,0,0.5)",
              color: "white",
              "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
            }}
            onClick={() => {
              setPreview("");
              onChange("");
              if (inputRef.current) inputRef.current.value = "";
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
          {uploading && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "rgba(255,255,255,0.7)",
                borderRadius: 2,
              }}
            >
              <CircularProgress size={32} />
            </Box>
          )}
        </Box>
      ) : (
        <Box
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          sx={{
            border: "2px dashed",
            borderColor: "grey.300",
            borderRadius: 2,
            p: 4,
            textAlign: "center",
            cursor: "pointer",
            transition: "border-color 0.2s",
            "&:hover": { borderColor: "primary.main" },
          }}
        >
          {uploading ? (
            <CircularProgress size={32} />
          ) : (
            <>
              <CloudUploadIcon sx={{ fontSize: 40, color: "grey.400", mb: 1 }} />
              <Typography color="text.secondary">
                点击或拖拽图片到此处上传
              </Typography>
              <Typography variant="caption" color="text.secondary">
                支持 JPEG、PNG、GIF、WebP，最大 5MB
              </Typography>
            </>
          )}
        </Box>
      )}
    </Box>
  );
}
