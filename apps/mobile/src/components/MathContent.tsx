import React, { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import { renderMath } from "../lib/math";

export function MathContent({ source, display = false, size = 17, color = "#414C43" }: {
  source: string; display?: boolean; size?: number; color?: string;
}) {
  const [showSource, setShowSource] = useState(false);
  const drawing = useMemo(() => {
    try { return { value: renderMath(source, display) }; }
    catch (error) { return { error: error instanceof Error ? error.message : "Invalid equation" }; }
  }, [source, display]);
  if (!drawing.value) return <Text selectable accessibilityLabel={`${drawing.error}: ${source}`}
    style={{ fontFamily: "monospace", color: "#823C28", fontSize: size }}>{source}</Text>;
  const { svg, width, height, depth } = drawing.value;
  const alignment = display ? undefined : Platform.OS === "web"
    ? { verticalAlign: -depth * size } as ViewStyle : { transform: [{ translateY: depth * size }] };
  const image = <SvgXml xml={svg} override={{ width: Math.max(1, width * size), height: Math.max(size, height * size), color, style: alignment,
    ...(Platform.OS === "web" ? { "aria-hidden": true } : { accessible: false }) }} />;
  if (!display) return <Text accessibilityLabel={source}>{image}</Text>;
  return <View style={{ marginVertical: 12, maxWidth: "100%" }}>
    <ScrollView horizontal contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`LaTeX: ${source}`} accessibilityHint="Show or hide equation source"
        onPress={() => setShowSource(value => !value)}>{image}</Pressable>
    </ScrollView>
    {showSource && <Text selectable style={{ fontFamily: "monospace", fontSize: 13, lineHeight: 21, color }}>{source}</Text>}
  </View>;
}
