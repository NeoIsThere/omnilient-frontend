import { View } from "react-native";
import type { Catalog, CommentTag } from "@omnilient/contracts";
import { useApp } from "../lib/state";
import { finalizationStatistics } from "../lib/learning";
import { Meter, PercentageBubble } from "./LearningStats";
import { colors, Label } from "./ui";

const tagColors = {
  accessibility_checking: { backgroundColor: "#E3EEDF", color: "#28563D" },
  topic_coverage_checking: { backgroundColor: "#EDE5FA", color: "#5B368C" },
  image_review: { backgroundColor: "#D6F1F1", color: "#155C64" },
  educational_value_checking: { backgroundColor: "#F4E9D1", color: "#77551D" },
  fact_checking: { backgroundColor: "#E2EBF7", color: "#2E507D" },
};

export function EditorialTag({ tag }: { tag: CommentTag }) {
  const { tr } = useApp();
  const labels = {
    accessibility_checking: tr("Accessibility", "Accessibilité"),
    topic_coverage_checking: tr("Topic coverage", "Couverture du programme"),
    image_review: tr("Image review", "Révision des illustrations"),
    educational_value_checking: tr("Educational value", "Valeur pédagogique"),
    fact_checking: tr("Fact checking", "Vérification des faits"),
  };
  const { backgroundColor, color } = tagColors[tag];
  return <View style={{ backgroundColor, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start" }}>
    <Label style={{ color, fontFamily: "Medium", fontSize: 13, lineHeight: 18 }}>{labels[tag]}</Label>
  </View>;
}

export function EditorialBody({ body }: { body: string }) {
  return <View style={{ gap: 5 }}>
    {body.split(/\r?\n/).map((line, index) => {
      const bullet = line.match(/^\s*[-*•]\s+(.+)$/);
      if (!line.trim()) return null;
      return bullet ? <View key={index} style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        <Label style={{ fontFamily: "Medium" }}>•</Label>
        <Label style={{ flex: 1, lineHeight: 24 }}>{bullet[1]}</Label>
      </View> : <Label key={index} style={{ lineHeight: 24 }}>{line}</Label>;
    })}
  </View>;
}

export function EditorialCompleteBadge({ lessonId }: { lessonId: string }) {
  const { adminView, editorialCompleteIds, tr } = useApp();
  if (!adminView || !editorialCompleteIds?.has(lessonId)) return null;
  return <View style={{ backgroundColor: "#DCEBD9", borderColor: "#83AA87", borderWidth: 1, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 4, alignSelf: "flex-start" }}>
    <Label style={{ color: "#255A35", fontFamily: "Medium", fontSize: 12, lineHeight: 18 }}>
      {tr("✓ Finalized", "✓ Finalisée")}
    </Label>
  </View>;
}

export function EditorialCompletionStats({ topics, detail = false }: { topics: Catalog["disciplines"][number]["topics"]; detail?: boolean }) {
  const { adminView, editorialCompleteTopicIds, tr } = useApp();
  if (!adminView) return null;
  if (!editorialCompleteTopicIds) return <Label style={{ color: colors.muted, fontSize: 13, marginVertical: 14 }}>{tr("Finalization status unavailable", "État de finalisation indisponible")}</Label>;
  const { all } = finalizationStatistics(topics, editorialCompleteTopicIds);
  return <View style={{ gap: 12, marginVertical: 14, marginBottom: detail ? 18 : 14 }}>
    <Meter label={tr("Lessons finalized", "Leçons finalisées")} done={all.done} total={all.total} />
    <Meter label={tr("★ Essentials finalized", "★ Essentielles finalisées")} done={all.starsDone} total={all.essential} />
  </View>;
}

export function EditorialFinalizationBubble({ topics, color }: { topics: Catalog["disciplines"][number]["topics"]; color: string }) {
  const { adminView, editorialCompleteTopicIds } = useApp();
  if (!adminView) return null;
  const counts = editorialCompleteTopicIds ? finalizationStatistics(topics, editorialCompleteTopicIds).all : null;
  return <PercentageBubble done={counts?.done ?? 0} total={counts?.total ?? 0} color={color} unavailable={!counts} />;
}
