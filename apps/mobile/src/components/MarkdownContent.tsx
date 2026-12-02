import React, { useMemo, useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { markdownImageId, markdownPlainText, parseMarkdown, safeMarkdownLink, type MarkdownToken } from "@omnilient/contracts";
import { LessonImage } from "./LessonImage";
import { MathContent } from "./MathContent";
import { CodeBlock } from "./CodeBlock";
import { ScriptText } from "./ScriptText";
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
// Images are native views, lifted out of Text while retaining emphasis/links.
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

export function MarkdownContent({ markdown, base = "", compact = false, textStyle, style, accessibilityRole }: {
  markdown: string; base?: string; compact?: boolean; textStyle?: StyleProp<TextStyle>; style?: StyleProp<ViewStyle>; accessibilityRole?: "header";
}) {
  const nodes = useMemo(() => tree(parseMarkdown(markdown)), [markdown]);
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const notes = nodes.find(node => node.token.type === "footnote_block_open")?.children || [];
  const custom = StyleSheet.flatten(textStyle) || {};
  const fontSize = custom.fontSize || 17, color = typeof custom.color === "string" ? custom.color : "#414C43";
  const lightText = /^#[a-f\d]{6}$/i.test(color) && [1, 3, 5].reduce((sum, start) => sum + parseInt(color.slice(start, start + 2), 16), 0) > 540;
  const linkStyle = [s.link, lightText ? { color: "#D7DEB8" } : undefined];
  const paragraph = compact ? { marginBottom: 4 } : s.paragraph;
  function inline(node: Node, key: number): React.ReactNode {
    const { token: t, children } = node;
    const body = children.map(inline);
    if (t.type === "math_inline") return <MathContent key={key} source={t.content} size={fontSize} color={color} />;
    if (t.type === "text" || t.type === "code_inline") return <Text key={key} style={t.type === "code_inline" ? s.code : undefined}>{t.content}</Text>;
    if (t.type === "softbreak") return " ";
    if (t.type === "hardbreak") return "\n";
    if (t.type === "footnote_anchor") return null;
    if (t.type === "sup_open" || t.type === "sub_open") return <ScriptText key={key} superscript={t.type === "sup_open"}
      text={markdownPlainText(t.children?.map(child => child.content).join("") || children.map(child => child.token.content).join(""))} size={fontSize} color={color}>{body}</ScriptText>;
    if (t.type === "footnote_ref") return <Text key={key} accessibilityRole="button" accessibilityLabel={`Footnote ${Number(t.meta?.id) + 1}`}
      onPress={() => setActiveNote(Number(t.meta?.id))} style={[s.script, linkStyle]}>[{Number(t.meta?.id) + 1}]</Text>;
    if (t.type === "link_open") {
      const href = String(t.attrGet("href") || "");
      return <Text key={key} accessibilityRole={safeMarkdownLink(href) ? "link" : undefined}
        style={safeMarkdownLink(href) ? linkStyle : undefined}
        onPress={safeMarkdownLink(href) ? () => { void Linking.openURL(href).catch(() => undefined); } : undefined}>{body}</Text>;
    }
    const format = t.type === "strong_open" ? s.strong : t.type === "em_open" ? s.em : t.type === "s_open" ? s.strike
      : t.type === "sup_open" ? [s.script, s.sup] : t.type === "sub_open" ? [s.script, s.sub]
      : t.type === "mark_open" ? s.mark : t.type === "ins_open" || t.type === "u_open" ? s.underline
      : t.type === "kbd_open" ? s.code : t.type === "small_open" ? s.script : t.type === "abbr_open" ? s.underline : undefined;
    return <Text key={key} style={format} accessibilityLabel={t.type === "abbr_open" ? String(t.attrGet("title") || "") : undefined}>{body.length ? body : t.content}</Text>;
  }
  function textContent(children: Node[], heading?: string, alignment?: TextStyle["textAlign"]) {
    return splitImages(children).map((part, key) => Array.isArray(part)
      ? <Text key={key} selectable accessibilityRole={heading ? "header" : undefined}
        style={[s.text, textStyle, heading ? { fontFamily: "Display", fontSize: heading === "h1" ? 30 : heading === "h2" ? 25 : 21, lineHeight: 36 } : undefined,
          alignment ? { textAlign: alignment } : undefined]}>{part.map(inline)}</Text>
      : base && markdownImageId(String(part.token.attrGet("src") || ""))
        ? <LessonImage key={key} base={base} imageId={markdownImageId(String(part.token.attrGet("src") || ""))!}
          alt={part.token.content} caption={part.token.attrGet("title") ? String(part.token.attrGet("title")) : undefined} />
        : <Text key={key} style={[s.text, textStyle]}>[{part.token.content}]</Text>);
  }
  function block(node: Node, key: number): React.ReactNode {
    const { token: t, children } = node;
    if (t.type === "inline") return <View key={key}>{textContent(children)}</View>;
    if (t.type === "heading_open") return <View key={key} style={s.heading}>{textContent(children.flatMap(n => n.children), t.tag)}</View>;
    if (t.type === "paragraph_open") return <View key={key} style={paragraph}>{children.map(block)}</View>;
    if (t.type === "math_block" || (t.type === "fence" && /^(?:math|latex|tex)\s*$/i.test(t.info.trim())))
      return <MathContent key={key} source={t.content} display size={fontSize} color={color} />;
    if (t.type === "fence" || t.type === "code_block") return <CodeBlock key={key} source={t.content.replace(/\n$/, "")} language={t.info.trim().split(/\s/)[0]} />;
    if (t.type === "hr") return <View key={key} style={s.rule} />;
    if (t.type === "blockquote_open") return <View key={key} style={[s.quote, lightText ? { backgroundColor: "#344733" } : undefined]}>{children.map(block)}</View>;
    if (t.type.startsWith("container_")) {
      const kind = t.type.slice(10, -5), title = t.info.trim().slice(kind.length).trim() || kind[0].toUpperCase() + kind.slice(1);
      const warning = kind === "warning" || kind === "important";
      return <View key={key} style={[s.callout, warning ? s.warning : undefined,
        lightText ? { backgroundColor: warning ? "#493C29" : "#344733", borderLeftColor: "#D7DEB8" } : undefined]}>
        <Text style={[s.text, s.strong, { color, marginBottom: 8 }]}>{title}</Text>{children.map(block)}</View>;
    }
    if (t.type === "bullet_list_open" || t.type === "ordered_list_open") {
      const start = Number(t.attrGet("start") || 1);
      return <View key={key} style={s.list}>{children.map((child, index) => {
        let task: string | undefined;
        const content = child.children.map(p => ({ ...p, children: p.children.map(n => ({ ...n, children: n.children.map((c, i) => {
          const match = i === 0 && c.token.type === "text" ? /^\[([ xX])\]\s+/.exec(c.token.content) : null;
          if (!match) return c;
          task = match[1];
          return { ...c, token: Object.assign(Object.create(Object.getPrototypeOf(c.token)), c.token, { content: c.token.content.slice(match[0].length) }) as MarkdownToken };
        }) })) }));
        return <View key={index} style={s.listItem}>
          <Text style={[s.marker, { color, fontSize }]} accessibilityLabel={task !== undefined ? task.trim() ? "Completed" : "Not completed" : undefined}>
            {task !== undefined ? task.trim() ? "☑" : "☐" : t.type === "ordered_list_open" ? `${start + index}.` : "•"}
          </Text><View style={{ flex: 1, minWidth: 0 }}>{content.map(block)}</View>
        </View>;
      })}</View>;
    }
    if (t.type === "table_open") return <ScrollView key={key} horizontal style={paragraph}><View>{children.map(block)}</View></ScrollView>;
    if (t.type === "tr_open") return <View key={key} style={s.row}>{children.map(block)}</View>;
    if (t.type === "th_open" || t.type === "td_open") {
      const alignment = /text-align:(left|center|right)/.exec(String(t.attrGet("style") || ""))?.[1] as TextStyle["textAlign"];
      return <View key={key} style={[s.cell, t.type === "th_open" ? lightText ? { backgroundColor: "#344733" } : s.tableHeader : undefined]}>
        {children.map((child, i) => child.token.type === "inline" ? <View key={i}>{textContent(child.children, undefined, alignment)}</View> : block(child, i))}
      </View>;
    }
    if (t.type === "dt_open") return <View key={key}>{textContent(children.flatMap(n => n.children))}</View>;
    if (t.type === "dd_open") return <View key={key} style={s.definition}>{children.map(block)}</View>;
    if (t.type === "footnote_block_open") return <View key={key} style={s.footnotes}>{children.map(block)}</View>;
    if (t.type === "footnote_open") return <View key={key} style={s.listItem}>
      <Text style={[s.marker, { color }]}>[{Number(t.meta?.id) + 1}]</Text><View style={{ flex: 1, minWidth: 0 }}>{children.map(block)}</View>
    </View>;
    if (t.type === "footnote_anchor") return null;
    return <View key={key}>{children.map(block)}</View>;
  }
  return <View accessibilityRole={accessibilityRole} style={[{ minWidth: 0, maxWidth: "100%" }, style]}>
    {nodes.map(block)}
    {activeNote !== null && <Modal transparent animationType="fade" onRequestClose={() => setActiveNote(null)}>
      <View style={{ flex: 1, backgroundColor: "rgba(20,35,25,0.5)", justifyContent: "center", alignItems: "center", padding: 24 }}>
        <View accessibilityViewIsModal style={{ backgroundColor: lightText ? colors.ink : colors.paper, padding: 24, borderRadius: 16, maxWidth: 650, width: "100%", maxHeight: "80%" }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close footnote" onPress={() => setActiveNote(null)} style={{ alignSelf: "flex-end", padding: 8 }}>
            <Text style={{ color: lightText ? colors.paper : colors.ink, fontSize: 20 }}>×</Text>
          </Pressable>
          <ScrollView>{notes.find(node => Number(node.token.meta?.id) === activeNote)?.children.map(block)}</ScrollView>
        </View>
      </View>
    </Modal>}
  </View>;
}

const s = StyleSheet.create({
  text: { fontFamily: "Body", color: "#414C43", fontSize: 17, lineHeight: 31 },
  paragraph: { marginBottom: 18 }, heading: { marginTop: 24, marginBottom: 16 },
  strong: { fontFamily: "Display" }, em: { fontStyle: "italic" }, strike: { textDecorationLine: "line-through" },
  underline: { textDecorationLine: "underline" }, mark: { backgroundColor: "#F5E9A9", color: "#253A32" },
  script: { fontSize: 12, lineHeight: 17 }, sup: { transform: [{ translateY: -5 }] }, sub: { transform: [{ translateY: 4 }] },
  code: { fontFamily: "monospace", fontSize: 14, lineHeight: 23, backgroundColor: "#E9EDE4", color: colors.ink },
  link: { color: colors.green, textDecorationLine: "underline" },
  quote: { borderLeftWidth: 3, borderLeftColor: colors.green, paddingLeft: 20, paddingTop: 12, marginBottom: 20, backgroundColor: "#E8EDDC" },
  callout: { borderLeftWidth: 3, borderLeftColor: colors.green, padding: 18, marginVertical: 12, borderRadius: 8, backgroundColor: "#E8EDDC" },
  warning: { borderLeftColor: "#A16B26", backgroundColor: "#FCF0DD" },
  rule: { height: 1, backgroundColor: colors.line, marginVertical: 20 },
  list: { marginBottom: 12 }, listItem: { flexDirection: "row", gap: 12 }, marker: { fontFamily: "Body", fontSize: 17, lineHeight: 31, minWidth: 25 },
  row: { flexDirection: "row" }, cell: { width: 240, padding: 12, borderWidth: 1, borderColor: colors.line }, tableHeader: { backgroundColor: "#E8EDDC" },
  definition: { paddingLeft: 22, marginBottom: 12, borderLeftWidth: 2, borderLeftColor: colors.line },
  footnotes: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 18, paddingTop: 16 },
});
