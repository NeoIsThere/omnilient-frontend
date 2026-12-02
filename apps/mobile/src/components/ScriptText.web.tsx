import React from "react";
import type { ScriptTextProps } from "./ScriptText";

export function ScriptText({ children, superscript, size, color }: ScriptTextProps) {
  const Tag = superscript ? "sup" : "sub";
  return <Tag style={{ verticalAlign: superscript ? "super" : "sub", fontSize: size * 0.75, lineHeight: 0, color }}>{children}</Tag>;
}
