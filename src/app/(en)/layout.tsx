import type { ReactNode } from "react";
import { RootDocument } from "@/components/root-document";

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
