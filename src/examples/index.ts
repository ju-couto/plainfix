import { fictionalExamples } from "./fictional";
import { studyExamples } from "./study";
import type { Example } from "./types";

export type { Example } from "./types";

export const examples: Example[] = [...fictionalExamples, ...studyExamples];

export function findExample(id: string): Example | undefined {
  return examples.find((e) => e.id === id);
}
