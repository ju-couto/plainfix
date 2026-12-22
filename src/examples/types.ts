import type { AnalysisMode } from "@/lib/analysis/types";

export interface Example {
  id: string;
  mode: AnalysisMode;
  /** "fictional" examples were written for Plainfix; "study" ones come from the author's undergraduate thesis. */
  origin: "fictional" | "study";
  title: { en: string; "pt-BR": string };
  summary: { en: string; "pt-BR": string };
  html: string;
  css: string;
}
