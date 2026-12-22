import type { ReactNode } from "react";
import { RootDocument } from "@/components/root-document";

export default function PortugueseLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="pt-BR">{children}</RootDocument>;
}
