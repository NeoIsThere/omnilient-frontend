import React from "react";
import { Image, Linking, Pressable, View } from "react-native";
import { LessonContentSchema } from "@omnilient/contracts";
import { Link } from "expo-router";
import { Shell } from "../components/Shell";
import { Label, colors, styles } from "../components/ui";
import { MarkdownContent } from "../components/MarkdownContent";
import { ContextualCard } from "../components/ContextualCard";
import example from "../content/example-lesson.json";

const lesson = LessonContentSchema.parse(example.document);
const diagram = require("../../assets/joule-energy-budget.png");

/** A public specimen with no topic record, learner progress or grading state. */
export default function ExampleLesson() {
  return <Shell><View style={{ maxWidth: 780, width: "100%", alignSelf: "center" }}>
    <Label style={styles.eyebrow}>SPECIAL EXAMPLE LESSON · ENGLISH</Label>
    <Label display accessibilityRole="header" style={[styles.title, { marginTop: 16 }]}>{lesson.title}</Label>
    <Label style={[styles.subtitle, { marginTop: 16 }]}>{lesson.summary}</Label>
    <Label style={{ color: colors.muted, fontSize: 13, marginTop: 16, marginBottom: 12 }}>
      {example.wordCount.toLocaleString("en")} words · {lesson.minutes} min read · Standalone example
    </Label>
    <Link href="/formatting-guide" style={{ color: colors.green, marginBottom: 28, textDecorationLine: "underline" }}>Explore the writing guide →</Link>
    {lesson.blocks.map((block, index) => {
      if (block.type === "markdown") return <MarkdownContent key={index} markdown={block.markdown} />;
      if (block.type === "contextual-card") return <ContextualCard key={index} card={block} />;
      if (block.type === "image") return <View key={index} style={{ marginVertical: 24 }}>
        <Image source={diagram} accessibilityLabel={block.alt} resizeMode="contain"
          style={{ width: "100%", aspectRatio: 11 / 12, borderRadius: 16 }} />
        <Label style={{ color: colors.muted, fontSize: 13, lineHeight: 22, marginTop: 12 }}>{block.caption}</Label>
        <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL("https://omnilient.com/examples/joule-energy-budget.png"); }} style={{ marginTop: 8 }}>
          <Label style={{ color: colors.green, textDecorationLine: "underline", fontSize: 13 }}>Open the full-size diagram ↗</Label>
        </Pressable>
      </View>;
      return null;
    })}
    <View style={{ borderTopWidth: 1, borderTopColor: colors.line, marginTop: 24, paddingTop: 24, gap: 16 }}>
      <Label style={styles.eyebrow}>SOURCES AND FURTHER READING</Label>
      {lesson.sources.map((source, index) => <View key={index} style={{ gap: 4 }}>
        <Pressable accessibilityRole="link" accessibilityLabel={source.title}
          onPress={() => { if (source.url) void Linking.openURL(source.url); }}>
          <Label style={{ color: colors.green, textDecorationLine: "underline" }}>{source.title}</Label>
        </Pressable>
        <Label style={{ color: colors.muted, fontSize: 13 }}>{source.locator}</Label>
      </View>)}
    </View>
  </View></Shell>;
}
