import React from "react";
import { Linking, Pressable, View } from "react-native";
import { ContextualCardSchema } from "@omnilient/contracts";
import { Shell } from "../components/Shell";
import { Label, styles } from "../components/ui";
import { MarkdownContent } from "../components/MarkdownContent";
import { ContextualCard } from "../components/ContextualCard";
import { scientificExample } from "../lib/scientific-example";
import { useApp } from "../lib/state";
import { Link } from "expo-router";
import example from "../content/example-lesson.json";

const exampleCard = ContextualCardSchema.parse(example.document.blocks.find(block => block.type === "contextual-card"));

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
      {tr("Acids, bases, pH, and biological buffers", "Acids, bases, pH, and biological buffers (en anglais)")} →
    </Link>
    <MarkdownContent markdown={scientificExample} />
    <MarkdownContent markdown={tr(
      "## Contextual card\n\nUse a `contextual-card` lesson block to introduce a relevant person, place or invention, with key facts and a connection to the lesson.",
      "## Carte contextuelle\n\nUtilisez un bloc de leçon `contextual-card` pour présenter une personne, un lieu ou une invention en lien avec la leçon, avec des faits clés et une explication de ce lien."
    )} />
    <ContextualCard card={exampleCard} />
  </View></Shell>;
}
