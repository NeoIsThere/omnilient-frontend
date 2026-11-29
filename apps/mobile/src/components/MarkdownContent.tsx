import React, { useMemo } from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { markdownImageId, parseMarkdown, safeMarkdownLink, type MarkdownToken } from "@omnilient/contracts";
import { LessonImage } from "./LessonImage";
import { colors } from "./ui";

type Node = { token: MarkdownToken; children: Node[] };
function tree(tokens: MarkdownToken[]): Node[] {
  const root: Node[] = [], stack = [root];
  for (const token of tokens) {
    if (token.nesting === -1) { stack.pop(); continue; }
    const node: Node = { token, children: token.children ? tree(token.children) : [] };
    stack[stack.length - 1].push(node);
    if (token.nesting === 1) stack.push(node.children);
  }
  return root;
}

// Lift images out of inline text while preserving surrounding emphasis/links.
function splitImages(nodes: Node[]): (Node[] | Node)[] {
  const parts: (Node[] | Node)[] = [];
  let text: Node[] = [];
  const flush = () => { if (text.length) { parts.push(text); text = []; } };
  for (const node of nodes) {
    if (node.token.type === "image") { flush(); parts.push(node); }
    else if (node.children.length) {
      for (const part of splitImages(node.children)) {
        if (Array.isArray(part)) text.push({ ...node, children: part });
        else { flush(); parts.push(part); }
      }
    } else text.push(node);
  }
  flush();
  return parts;
}

export function MarkdownContent({ markdown, base }: { markdown: string; base: string }) {
  const nodes = useMemo(() => tree(parseMarkdown(markdown)), [markdown]);
  function inline(node: Node, key: number): React.ReactNode {
    const { token: t, children } = node;
    const body = children.map(inline);
    if (t.type === "text" || t.type === "code_inline") return <Text key={key} style={t.type === "code_inline" ? s.code : undefined}>{t.content}</Text>;
    if (t.type === "softbreak") return " ";
    if (t.type === "hardbreak") return "\n";
    if (t.type === "link_open") {
      const href = String(t.attrGet("href") || "");
      return <Text key={key} accessibilityRole={safeMarkdownLink(href) ? "link" : undefined}
        style={safeMarkdownLink(href) ? s.link : undefined}
        onPress={safeMarkdownLink(href) ? () => { void Linking.openURL(href).catch(() => undefined); } : undefined}>{body}</Text>;
    }
    return <Text key={key} style={t.type === "strong_open" ? s.strong : t.type === "em_open" ? s.em : t.type === "s_open" ? s.strike : undefined}>{body.length ? body : t.content}</Text>;
  }
  function textContent(children: Node[], heading?: string) {
    return splitImages(children).map((part, key) => Array.isArray(part)
      ? <Text key={key} accessibilityRole={heading ? "header" : undefined}
        style={[s.text, heading ? { fontFamily: "Display", fontSize: heading === "h1" ? 30 : heading === "h2" ? 25 : 21, lineHeight: 36 } : undefined]}>{part.map(inline)}</Text>
      : <LessonImage key={key} base={base} imageId={markdownImageId(String(part.token.attrGet("src") || ""))!}
        alt={part.token.content} caption={part.token.attrGet("title") ? String(part.token.attrGet("title")) : undefined} />);
  }
  function block(node: Node, key: number): React.ReactNode {
    const { token: t, children } = node;
    if (t.type === "inline") return <View key={key}>{textContent(children)}</View>;
    if (t.type === "heading_open") return <View key={key} style={s.heading}>{textContent(children.flatMap(n => n.children), t.tag)}</View>;
    if (t.type === "paragraph_open") return <View key={key} style={s.paragraph}>{children.map(block)}</View>;
    if (t.type === "fence" || t.type === "code_block") return <ScrollView key={key} horizontal style={s.pre}><Text selectable style={s.code}>{t.content.replace(/\n$/, "")}</Text></ScrollView>;
    if (t.type === "hr") return <View key={key} style={s.rule} />;
    if (t.type === "blockquote_open") return <View key={key} style={s.quote}>{children.map(block)}</View>;
    if (t.type === "bullet_list_open" || t.type === "ordered_list_open") {
      const start = Number(t.attrGet("start") || 1);
      return <View key={key} style={s.list}>{children.map((child, index) => <View key={index} style={s.listItem}>
        <Text style={s.marker}>{t.type === "ordered_list_open" ? `${start + index}.` : "•"}</Text>
        <View style={{ flex: 1, minWidth: 0 }}>{child.children.map(block)}</View>
      </View>)}</View>;
    }
    if (t.type === "table_open") return <ScrollView key={key} horizontal style={s.paragraph}><View>{children.map(block)}</View></ScrollView>;
    if (t.type === "tr_open") return <View key={key} style={s.row}>{children.map(block)}</View>;
    if (t.type === "th_open" || t.type === "td_open") return <View key={key} style={[s.cell, t.type === "th_open" ? s.tableHeader : undefined]}>{children.map(block)}</View>;
    return <View key={key}>{children.map(block)}</View>;
  }
  return <View>{nodes.map(block)}</View>;
}

const s = StyleSheet.create({
  text: { fontFamily: "Body", color: "#414C43", fontSize: 17, lineHeight: 31 },
  paragraph: { marginBottom: 18 }, heading: { marginTop: 24, marginBottom: 16 },
  strong: { fontFamily: "Display" }, em: { fontStyle: "italic" }, strike: { textDecorationLine: "line-through" },
  code: { fontFamily: "monospace", fontSize: 14, lineHeight: 23, backgroundColor: "#E9EDE4", color: colors.ink },
  pre: { padding: 16, backgroundColor: "#E9EDE4", borderRadius: 10, marginBottom: 20 },
  link: { color: colors.green, textDecorationLine: "underline" },
  quote: { borderLeftWidth: 3, borderLeftColor: colors.green, paddingLeft: 20, paddingTop: 12, marginBottom: 20, backgroundColor: "#E8EDDC" },
  rule: { height: 1, backgroundColor: colors.line, marginVertical: 20 },
  list: { marginBottom: 12 }, listItem: { flexDirection: "row", gap: 12 }, marker: { fontFamily: "Body", fontSize: 17, lineHeight: 31, minWidth: 25 },
  row: { flexDirection: "row" }, cell: { width: 180, padding: 12, borderWidth: 1, borderColor: colors.line }, tableHeader: { backgroundColor: "#E8EDDC" },
});
