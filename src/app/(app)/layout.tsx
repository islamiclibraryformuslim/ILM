import type { ReactNode } from "react";
import { AppFrame } from "@/components/layout/AppFrame";

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return <AppFrame>{children}</AppFrame>;
}
