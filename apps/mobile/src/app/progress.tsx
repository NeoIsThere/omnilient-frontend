import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import type { Attempt } from "@omnilient/contracts";
import { useApp } from "../lib/state";
import { displayLessonTitle, numberTopics } from "../lib/topic-numbering";
import { LearningStats, ProgressBubble } from "../components/LearningStats";
import { bookmark, statistics } from "../lib/learning";
import { Shell } from "../components/Shell";
import { EditorialCompletionStats, EditorialFinalizationBubble } from "../components/EditorialComment";
import {
  Button,
  colors,
  ErrorBox,
  Label,
  Loading,
  styles,
} from "../components/ui";
export default function ProgressRoute() {
  const { session, language, adminView } = useApp();
  return adminView ? <FinalizationProgress /> : <Progress key={`${session?.user.id}:${language}`} />;
}

function FinalizationProgress() {
  const { catalog, error, retry, tr, editorialCompleteIds } = useApp();
  if (!catalog) return <Shell>{error ? <ErrorBox message={error} retry={retry} /> : <Loading />}</Shell>;
  const finalized = catalog.disciplines.flatMap(d => {
    const numbers = numberTopics(d.topics);
    return d.topics.flatMap(t => t.lessons.filter(l => editorialCompleteIds?.has(l.id)).map(l => ({
      ...l, title: (t.essential ? "★ " : "") + displayLessonTitle(l.title, t.id, numbers), discipline: d.name,
    })));
  });
  return <Shell>
    <Label display accessibilityRole="header" style={styles.title}>{tr("Lesson finalization", "Finalisation des leçons")}</Label>
    <View style={[styles.card, { marginTop: 18 }]}>
      <EditorialCompletionStats topics={catalog.disciplines.flatMap(d => d.topics)} detail />
    </View>
    <Label display style={{ fontSize: 24, marginVertical: 18 }}>{tr("Disciplines", "Disciplines")}</Label>
    <View style={{ flexDirection: "row", gap: 14, flexWrap: "wrap" }}>
      {catalog.disciplines.map(d => <Pressable key={d.id} accessibilityRole="link"
        style={[styles.card, { flexGrow: 1, flexBasis: 290 }]} onPress={() => router.push(`/discipline/${d.id}`)}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <EditorialFinalizationBubble topics={d.topics} color={d.color} />
          <Label display style={{ fontSize: 19, flex: 1 }}>{d.name} →</Label>
        </View>
        <EditorialCompletionStats topics={d.topics} detail />
      </Pressable>)}
    </View>
    {editorialCompleteIds && <>
      <Label display accessibilityRole="header" style={{ fontSize: 26, marginTop: 35, marginBottom: 20 }}>{tr("Finalized lessons", "Leçons finalisées")}</Label>
      {finalized.length ? <View style={{ gap: 10 }}>
        {finalized.map(lesson => <Pressable key={lesson.id} accessibilityRole="link" onPress={() => router.push(`/lesson/${lesson.id}`)}
          style={[styles.card, { flexDirection: "row", gap: 15, alignItems: "center" }]}>
          <Label style={{ color: colors.green }}>✓</Label>
          <View style={{ flex: 1, gap: 5 }}>
            <Label display style={{ fontSize: 20 }}>{lesson.title}</Label>
            <Label style={{ fontSize: 12, color: colors.muted }}>{lesson.discipline}</Label>
          </View>
          <Label>→</Label>
        </Pressable>)}
      </View> : <View style={styles.card}><Label style={{ color: colors.muted }}>{tr("No lessons have been finalized yet.", "Aucune leçon n’a encore été finalisée.")}</Label></View>}
    </>}
  </Shell>;
}

function Progress() {
  const { tr, session, progress, request, catalog, language, progressReady } = useApp();
  const [attempts, setAttempts] = useState<Attempt[] | null>(null),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    if (session)
      request<Attempt[]>("/me/attempts")
        .then((v) => {
          if (active) {
            setAttempts(v);
            setError("");
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    return () => {
      active = false;
    };
  }, [request, session, reload]);
  if (!session)
    return (
      <Shell>
        <View style={{ paddingVertical: 45, gap: 20, maxWidth: 620 }}>
          <Label style={styles.eyebrow}>
            {tr("YOUR LEARNING, CONNECTED", "VOTRE APPRENTISSAGE, CONNECTÉ")}
          </Label>
          <Label display style={styles.title}>
            {tr("Every discovery adds up.", "Chaque découverte compte.")}
          </Label>
          <Label style={styles.subtitle}>
            {tr(
              "Sign in to save completed lessons and revisit your quiz results, in any language.",
              "Connectez-vous pour enregistrer vos leçons et retrouver vos résultats, dans chaque langue.",
            )}
          </Label>
          <Button
            onPress={() => router.push("/sign-in")}
            style={{ alignSelf: "flex-start" }}
          >
            {tr("Start your journey", "Commencer votre parcours")} →
          </Button>
        </View>
      </Shell>
    );
  if (!progressReady) return <Shell><Loading /></Shell>;
  const completed = progress.filter(p => p.completed);
  const global = statistics(catalog?.disciplines.flatMap(d => d.topics) ?? [], progress).all;
  const lessons = catalog?.disciplines.flatMap((d) => {
    const numbers = numberTopics(d.topics);
    return d.topics.flatMap((t) => t.lessons.map((l) => ({
      ...l,
      title: (t.essential ? "★ " : "") + displayLessonTitle(l.title, t.id, numbers),
    })));
  }) || [];
  return (
    <Shell>
      <Label style={styles.eyebrow}>
        {tr("YOUR LEARNING JOURNEY", "VOTRE PARCOURS")}
      </Label>
      <Label
        display
        accessibilityRole="header"
        style={[styles.title, { marginTop: 12 }]}
      >
        {tr("Keep your curiosity growing.", "Cultivez votre curiosité.")}
      </Label>
      <Label style={[styles.subtitle, { marginTop: 12, marginBottom: 30 }]}>
        {tr(
          "One lesson at a time. Your progress travels with you across languages.",
          "Une leçon à la fois. Votre progression vous suit dans toutes les langues.",
        )}
      </Label>
      {catalog && <>
        <View style={styles.card}><LearningStats stats={global} detail showWeeklySelector /></View>
        <Label display style={{ fontSize: 24, marginVertical: 18 }}>{tr("Knowledge map", "Carte des connaissances")}</Label>
        <View style={{ flexDirection: "row", gap: 14, flexWrap: "wrap" }}>
          {catalog.disciplines.map(d => {
            const { all } = statistics(d.topics, progress);
            const { resume } = bookmark(d.topics, progress);
            return <Pressable key={d.id} accessibilityRole="link"
            style={[styles.card, { flexGrow: 1, flexBasis: 290 }]} onPress={() => router.push(resume ? `/lesson/${resume}` : `/discipline/${d.id}`)}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <ProgressBubble stats={all} color={d.color} />
              <Label display style={{ fontSize: 19, flex: 1 }}>{d.name} →</Label>
            </View>
            <LearningStats stats={all} detail />
          </Pressable>;
          })}
        </View>
      </>}
      <Label
        display
        accessibilityRole="header"
        style={{ fontSize: 26, marginTop: 35, marginBottom: 20 }}
      >
        {tr("Completed lessons", "Leçons terminées")}
      </Label>
      {completed.length ? (
        <View style={{ gap: 10 }}>
          {completed.map((p) => (
            <Pressable
              accessibilityRole="link"
              key={p.lessonId}
              onPress={() => router.push(`/lesson/${p.lessonId}`)}
              style={[
                styles.card,
                { flexDirection: "row", gap: 15, alignItems: "center" },
              ]}
            >
              <Label style={{ color: colors.green }}>✓</Label>
              <View style={{ flex: 1, gap: 5 }}>
                <Label display style={{ fontSize: 20 }}>
                  {lessons.find((l) => l.id === p.lessonId)?.title || p.lessonId}
                </Label>
              </View>
              <Label>→</Label>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.card}>
          <Label style={{ color: colors.muted }}>
            {tr(
              "Your first discovery is waiting. Answer every quiz question correctly to complete a lesson.",
              "Votre première découverte vous attend. Répondez correctement à toutes les questions du quiz pour terminer une leçon.",
            )}
          </Label>
          <Button
            secondary
            onPress={() => router.push("/")}
            style={{ alignSelf: "flex-start", marginTop: 15 }}
          >
            {tr("Explore the library", "Explorer la bibliothèque")} →
          </Button>
        </View>
      )}
      <Label
        display
        accessibilityRole="header"
        style={{ fontSize: 26, marginTop: 35, marginBottom: 20 }}
      >
        {tr("Recent quiz attempts", "Derniers quiz réalisés")}
      </Label>
      {error ? (
        <ErrorBox message={error} retry={() => setReload((v) => v + 1)} />
      ) : !attempts ? (
        <Loading />
      ) : !attempts.length ? (
        <View style={styles.card}>
          <Label style={{ color: colors.muted }}>
            {tr(
              "No attempts yet. A short quiz follows each available lesson.",
              "Aucun essai pour le moment. Un petit quiz accompagne chaque leçon disponible.",
            )}
          </Label>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {attempts.map((a) => (
            <View
              key={a.id}
              style={[
                styles.card,
                { flexDirection: "row", alignItems: "center", gap: 15 },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Label style={{ fontFamily: "Medium" }}>{a.quizId}</Label>
                <Label
                  style={{ fontSize: 12, color: colors.muted, marginTop: 5 }}
                >
                  {new Date(a.createdAt).toLocaleString(language)} ·{" "}
                  {a.language.toUpperCase()}
                </Label>
              </View>
              <Label display style={{ fontSize: 26 }}>
                {a.score}%
              </Label>
            </View>
          ))}
        </View>
      )}
    </Shell>
  );
}
