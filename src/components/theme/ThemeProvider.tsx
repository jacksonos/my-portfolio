"use client";
import { useTheme } from "@/hooks/useTheme";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Calls useTheme once on mount to ensure initial state sync
  useTheme();
  return <>{children}</>;
}
