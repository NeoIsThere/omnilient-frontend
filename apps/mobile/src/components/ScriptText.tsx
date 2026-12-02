import React from "react";
import { MathContent } from "./MathContent";

export type ScriptTextProps = { children: React.ReactNode; text: string; superscript: boolean; size: number; color: string };
export function ScriptText({ text, superscript, size, color }: ScriptTextProps) {
  const escaped = text.replace(/([{}%&#_$])/g, "\\$1");
  return <MathContent source={`{}${superscript ? "^" : "_"}{\\text{${escaped}}}`} size={size} color={color} />;
}
