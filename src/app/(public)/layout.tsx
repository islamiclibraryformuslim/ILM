import type { ReactNode } from "react";
import { AppFrame } from "@/components/layout/AppFrame";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <AppFrame>{children}</AppFrame>;
}
