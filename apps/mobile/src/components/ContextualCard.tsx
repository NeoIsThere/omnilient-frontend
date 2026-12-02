import React, { useState } from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import type { ContextualCardContent } from "@omnilient/contracts";
import { Label } from "./ui";
import { MarkdownContent } from "./MarkdownContent";

export function ContextualCard({ card, base = "" }: { card: ContextualCardContent; base?: string }) {
  const [width, setWidth] = useState(0);
  const compact = width < 560;
  const padding = compact ? 24 : 36;
  return (
    <View
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      style={s.card}
    >
      <View style={[s.header, { padding }]}>
        <Label style={s.category}>{card.categoryLabel}</Label>
        <Label accessibilityRole="header" style={[s.name, { fontSize: compact ? 30 : 38, lineHeight: compact ? 39 : 49 }]}>
          {card.name}
        </Label>
        <MarkdownContent markdown={card.subtitle} base={base} compact textStyle={s.subtitle} />
      </View>
      <View style={{ padding, gap: 28 }}>
        <View style={s.facts}>
          {card.facts.map((fact, index) => (
            <View key={index} style={{ flexBasis: compact ? "100%" : "45%", flexGrow: 1, minWidth: 0, gap: 7 }}>
              <Label style={s.secondary}>{fact.label}</Label>
              <MarkdownContent markdown={fact.value} base={base} compact textStyle={s.factValue} />
              {fact.detail ? <MarkdownContent markdown={fact.detail} base={base} compact textStyle={s.secondary} /> : null}
            </View>
          ))}
        </View>
        <View style={s.divider} />
        <MarkdownContent markdown={card.overview} base={base} compact textStyle={s.body} />
        <View style={s.relevance}>
          <Label style={s.relevanceLabel}>{card.relevanceLabel}</Label>
          <MarkdownContent markdown={card.relevance} base={base} compact textStyle={s.body} />
        </View>
      </View>
      {card.source ? <View style={[s.footer, { paddingHorizontal: padding }]}>
        {card.source.url ? <Pressable accessibilityRole="link" accessibilityLabel={card.source.title}
          onPress={() => { void Linking.openURL(card.source!.url!).catch(() => undefined); }}>
          <Label style={[s.source, { textDecorationLine: "underline" }]}>{card.source.title}</Label>
        </Pressable> : <Label style={s.source}>{card.source.title}</Label>}
        {card.source.locator ? <Label style={s.source}>{card.source.locator}</Label> : null}
      </View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: "#25342B", borderColor: "#465747", borderWidth: 1, borderRadius: 22, overflow: "hidden", marginVertical: 24, width: "100%", maxWidth: 840, alignSelf: "center" },
  header: { backgroundColor: "#344733", gap: 16 },
  category: { color: "#D7DEB8", fontFamily: "Medium", fontSize: 12, lineHeight: 19, letterSpacing: 2, textTransform: "uppercase" },
  name: { color: "#F3F0DE", fontFamily: "CardTitle" },
  subtitle: { color: "#D7DEB8", fontFamily: "Medium", fontSize: 17, lineHeight: 27 },
  facts: { flexDirection: "row", flexWrap: "wrap", gap: 24 },
  secondary: { color: "#B8C6C2", fontSize: 16, lineHeight: 26 },
  factValue: { color: "#F3F0DE", fontFamily: "Medium", fontSize: 18, lineHeight: 28 },
  divider: { height: 1, backgroundColor: "#465747" },
  body: { color: "#F3F0DE", fontSize: 17, lineHeight: 29 },
  relevance: { borderLeftWidth: 3, borderLeftColor: "#576C59", paddingLeft: 20, gap: 12 },
  relevanceLabel: { color: "#D7DEB8", fontFamily: "Medium", fontSize: 16, lineHeight: 26 },
  footer: { backgroundColor: "#202D25", borderTopColor: "#465747", borderTopWidth: 1, paddingVertical: 20 },
  source: { color: "#B8C6C2", fontSize: 14, lineHeight: 23 },
});
