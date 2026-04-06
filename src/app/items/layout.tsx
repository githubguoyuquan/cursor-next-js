import AuthGuard from "@/components/AuthGuard";
import { ReactNode } from "react";

export default function ItemsLayout({ children }: { children: ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
