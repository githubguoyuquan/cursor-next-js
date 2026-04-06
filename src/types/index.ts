export interface UserInfo {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  provider: string;
  role: string;
}

export interface ItemData {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  status: string;
  imageUrl: string | null;
  fileUrl: string | null;
  userId: string;
  user?: { id: string; name: string | null; email: string };
  _count?: { comments: number; favorites: number };
  createdAt: string;
  updatedAt: string;
}

export interface CommentData {
  id: string;
  content: string;
  userId: string;
  itemId: string;
  user: { id: string; name: string | null; avatar: string | null };
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SpreadsheetData {
  headers: string[];
  rows: Record<string, string | number | boolean | null>[];
  sheetName: string;
}
