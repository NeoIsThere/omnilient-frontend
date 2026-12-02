import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import Prism from "prismjs";
import "prismjs/components/prism-python";
import "prismjs/components/prism-r";
import "prismjs/components/prism-matlab";
import "prismjs/components/prism-julia";
import "prismjs/components/prism-json";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-typescript";

const palette: Record<string, string> = {
  comment: "#677264", prolog: "#677264", keyword: "#75459A", boolean: "#75459A",
  function: "#2C617B", number: "#9B4C24", string: "#386D34", operator: "#6E492B",
  "class-name": "#2C617B", property: "#75459A", punctuation: "#46554A",
};
function highlighted(value: string | Prism.Token | (string | Prism.Token)[], key = 0): React.ReactNode {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map((part, i) => <React.Fragment key={i}>{highlighted(part, i)}</React.Fragment>);
  return <Text key={key} style={{ color: palette[value.type] }}>{highlighted(value.content)}</Text>;
}
export function CodeBlock({ source, language }: { source: string; language?: string }) {
  const parts = useMemo(() => {
    const name = ({ py: "python", js: "javascript", ts: "typescript", sh: "bash" } as Record<string, string>)[language || ""] || language || "";
    const grammar = Prism.languages[name];
    return grammar && source.length <= 20000 ? Prism.tokenize(source, grammar) : source;
  }, [source, language]);
  return <View style={{ backgroundColor: "#E9EDE4", borderRadius: 10, marginBottom: 18, padding: 16 }}>
    {!!language && <Text style={{ fontFamily: "Medium", fontSize: 11, color: "#566453", marginBottom: 10 }}>{language}</Text>}
    <ScrollView horizontal><Text selectable style={{ fontFamily: "monospace", color: "#253A32", fontSize: 14, lineHeight: 23 }}>{highlighted(parts)}</Text></ScrollView>
  </View>;
}
