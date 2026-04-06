import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import * as XLSX from "xlsx";

const ALLOWED_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
];

const ALLOWED_EXTENSIONS = [".xlsx", ".xls", ".csv"];

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "请选择电子表格文件" },
        { status: 400 }
      );
    }

    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { success: false, error: "仅支持 .xlsx、.xls、.csv 格式" },
        { status: 400 }
      );
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: "文件大小不能超过 10MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const workbook = XLSX.read(bytes, { type: "array" });

    const sheets = workbook.SheetNames.map((sheetName) => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        worksheet,
        { defval: null }
      );

      const headers =
        jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

      return {
        sheetName,
        headers,
        rows: jsonData,
        totalRows: jsonData.length,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        filename: file.name,
        sheets,
        totalSheets: sheets.length,
      },
    });
  } catch (error) {
    console.error("Spreadsheet parse error:", error);
    return NextResponse.json(
      { success: false, error: "电子表格解析失败" },
      { status: 500 }
    );
  }
}
