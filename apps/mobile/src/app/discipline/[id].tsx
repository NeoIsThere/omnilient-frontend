import { useState, useRef } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { bookmark, statistics } from "../../lib/learning";
import { LearningStats } from "../../components/LearningStats";
import { Shell } from "../../components/Shell";
import { TopicTree } from "../../components/TopicTree";
import { DeleteControl } from "../../components/DeleteControl";
import { colors, ErrorBox, Label, Loading, styles } from "../../components/ui";
import { useApp } from "../../lib/state";

export default function DisciplineRoute() {
  const { id, q } = useLocalSearchParams<{ id: string; q?: string }>();
  return <Discipline key={id} id={id} initialQuery={q || ""} />;
}
function Discipline({ id, initialQuery }: { id: string; initialQuery: string }) {
  const { catalog, error, retry, tr, language, progress, editorialCompleteIds } = useApp();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const treeY = useRef(0);
  const scrolled = useRef(false);
  const [onlyEssential, setOnlyEssential] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  if (!catalog) return <Shell>{error ? <ErrorBox message={error} retry={retry} /> : <Loading />}</Shell>;
  const discipline = catalog.disciplines.find(d => d.id === id);
  const lessons = discipline?.topics.flatMap(t => t.lessons) || [];
  const { resume, last } = bookmark(discipline?.topics ?? [], progress);
  const target = !query && !onlyEssential && !resume ? last : undefined;
  return <Shell scrollRef={scroll}>
    <Pressable accessibilityRole="link" onPress={() => router.push("/")} style={{ alignSelf: "flex-start", paddingVertical: 12, marginBottom: 18 }}>
      <Label style={{ color: colors.green, fontSize: 13 }}>← {tr("All disciplines", "Toutes les disciplines")}</Label>
    </Pressable>
    {!discipline ? <Label>{tr("Discipline not found.", "Discipline introuvable.")}</Label> : <>
      <Label style={styles.eyebrow}>{tr("EXPLORE THE CURRICULUM", "EXPLOREZ LE PROGRAMME")}</Label>
      <Label display accessibilityRole="header" style={[styles.title, { marginTop: 12 }]}>{discipline.name}</Label>
      <DeleteControl kind="subjects" id={id} name={discipline.name} onDeleted={() => router.replace("/")} />
      <Label style={[styles.subtitle, { marginTop: 10 }]}>{discipline.description}</Label>
      <LearningStats stats={statistics(discipline.topics, progress).all} detail />
      {resume && <Pressable accessibilityRole="link" style={{ paddingVertical: 12 }} onPress={() => router.push(`/lesson/${resume}`)}>
        <Label style={{ color: colors.green, fontFamily: "Medium" }}>{tr("Resume", "Reprendre")} · {lessons.find(l => l.id === resume)?.title} →</Label>
      </Pressable>}
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: onlyEssential }} onPress={() => setOnlyEssential(v => !v)}
        style={{ alignSelf: "flex-start", marginBottom: 14, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 10, backgroundColor: onlyEssential ? colors.green : colors.lime }}>
        <Label style={{ color: onlyEssential ? "white" : colors.green, fontFamily: "Medium", fontSize: 13 }}>
          ★ {tr("Essentials only", "Essentielles uniquement")} · {onlyEssential ? tr("On", "Oui") : tr("Off", "Non")}
        </Label>
      </Pressable>
      {editorialCompleteIds && lessons.length > 0 && <Label style={{ color: colors.green, fontFamily: "Medium", marginBottom: 14 }}>
        {lessons.filter(l => editorialCompleteIds.has(l.id)).length}/{lessons.length} {tr("lessons editorially finalized", "leçons dont la révision est finalisée")}
      </Label>}
      {!lessons.length && <Label style={{ fontSize: 13, color: colors.muted, lineHeight: 22, marginBottom: 16 }}>
        {tr("Browse the outline below. Lessons will become readable here as they are published.", "Parcourez le programme ci-dessous. Les leçons seront accessibles ici au fil de leur publication.")}
      </Label>}
      <TextInput accessibilityLabel={tr("Search topics and lessons", "Rechercher des thèmes et des leçons")}
        value={query} onChangeText={setQuery} placeholder={tr("Search this discipline…", "Rechercher dans cette discipline…")}
        placeholderTextColor={colors.muted} style={[styles.input, { fontSize: 14, marginBottom: 12 }]} />
      <View onLayout={e => { treeY.current = e.nativeEvent.layout.y; }} style={{ marginBottom: 24 }}>
        <TopicTree key={`${id}:${language}:${target ?? ""}`} target={target} onlyEssential={onlyEssential}
          onTarget={offset => requestAnimationFrame(() => {
            if (scrolled.current || !treeY.current || !scroll.current) return;
            scrolled.current = true;
            scroll.current.scrollTo({ y: treeY.current + offset, animated: false });
          })} topics={discipline.topics} query={query} />
      </View>
    </>}
  </Shell>;
}
