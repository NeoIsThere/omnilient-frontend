import React from "react";
import { Linking, Pressable, View } from "react-native";
import { Shell } from "../components/Shell";
import { Label, styles } from "../components/ui";
import { MarkdownContent } from "../components/MarkdownContent";
import { scientificExample } from "../lib/scientific-example";
import { useApp } from "../lib/state";
import { Link } from "expo-router";

export default function FormattingGuide() {
  const { tr } = useApp();
  return <Shell><View style={{ maxWidth: 780, width: "100%", alignSelf: "center" }}>
    <Label display accessibilityRole="header" style={styles.title}>{tr("Scientific writing guide", "Guide de rédaction scientifique")}</Label>
    <Label style={[styles.subtitle, { marginTop: 12, marginBottom: 24 }]}>
      {tr("The same formatting works in lessons, quiz questions, choices and feedback. Select text to copy it; tap a displayed equation to see its LaTeX source.",
        "La même mise en forme fonctionne dans les leçons, les questions, les choix et les corrections. Sélectionnez le texte pour le copier ; touchez une équation pour voir son code LaTeX.")}
    </Label>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 20, marginBottom: 24 }}>
      <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL("https://omnilient.com/docs/scientific-writing/"); }}>
        <Label style={{ textDecorationLine: "underline" }}>{tr("Full syntax reference", "Référence complète de la syntaxe")} ↗</Label>
      </Pressable>
      <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL("https://api.omnilient.com/api/docs"); }}>
        <Label style={{ textDecorationLine: "underline" }}>Swagger API ↗</Label>
      </Pressable>
    </View>
    <Link href="/example-lesson" style={{ color: "#294D3D", textDecorationLine: "underline", marginBottom: 24 }}>
      {tr("Read the complete example lesson: How does motion warm water?", "Lire la leçon d’exemple complète en anglais : How does motion warm water?")} →
    </Link>
    <MarkdownContent markdown={scientificExample} />
  </View></Shell>;
}
