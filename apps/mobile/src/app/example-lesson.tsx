import React from "react";
import { Image, Linking, Pressable, View } from "react-native";
import { LessonContentSchema } from "@omnilient/contracts";
import { Shell } from "../components/Shell";
import { Label, colors, styles } from "../components/ui";
import { MarkdownContent } from "../components/MarkdownContent";
import { ContextualCard } from "../components/ContextualCard";
import example from "../content/example-lesson.json";

const lesson = LessonContentSchema.parse(example.document);
const diagram = require("../../assets/bicarbonate-buffer.png");

/** A public specimen with no topic record, learner progress or grading state. */
export default function ExampleLesson() {
  return <Shell><View style={{ maxWidth: 780, width: "100%", alignSelf: "center" }}>
    <Label display accessibilityRole="header" style={styles.title}>{lesson.title}</Label>
    <Label style={[styles.subtitle, { marginTop: 16, marginBottom: 28 }]}>{lesson.summary}</Label>
    {lesson.blocks.map((block, index) => {
      if (block.type === "markdown") return <MarkdownContent key={index} markdown={block.markdown} />;
      if (block.type === "contextual-card") return <ContextualCard key={index} card={block} />;
      if (block.type === "image") return <View key={index} style={{ marginVertical: 24 }}>
        <View style={{ width: "100%", aspectRatio: 5 / 4 }}>
          <Image source={diagram} accessibilityLabel={block.alt} resizeMode="contain"
            style={{ width: "100%", height: "100%", borderRadius: 12 }} />
        </View>
        <Label style={{ color: colors.muted, fontSize: 13, lineHeight: 22, marginTop: 12 }}>{block.caption}</Label>
        <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL("https://omnilient.com/examples/bicarbonate-buffer.png"); }} style={{ marginTop: 8 }}>
          <Label style={{ color: colors.green, textDecorationLine: "underline", fontSize: 13 }}>Open the full-size diagram ↗</Label>
        </Pressable>
      </View>;
      return null;
    })}
    <View style={{ borderTopWidth: 1, borderTopColor: colors.line, marginTop: 24, paddingTop: 24, gap: 16 }}>
      <Label style={styles.eyebrow}>SOURCES</Label>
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
