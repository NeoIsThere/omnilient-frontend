import React, { useEffect, useState } from "react";
import { Linking, Pressable, View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LessonContentSchema, type LessonContent, type QuizMetadata } from "@omnilient/contracts";
import { useApp } from "../../lib/state";
import { api, content } from "../../lib/client";
import { Shell } from "../../components/Shell";
import { LessonImage } from "../../components/LessonImage";
import { ContextualCard } from "../../components/ContextualCard";
import { MarkdownContent } from "../../components/MarkdownContent";
import { DeleteControl } from "../../components/DeleteControl";
import { LessonComments } from "../../components/LessonComments";
import { EditorialCompleteBadge } from "../../components/EditorialComment";
import { displayLessonTitle, numberTopics } from "../../lib/topic-numbering";
import {
  Button,
  colors,
  ErrorBox,
  Label,
  Loading,
  styles,
} from "../../components/ui";
export default function LessonRoute() {
  const { id, review } = useLocalSearchParams<{ id: string; review?: string }>();
  const { language, session } = useApp();
  return <Lesson key={`${id}:${language}:${session?.token ?? ""}:${session?.user.isAdmin}:${review ?? ""}`} id={id} review={review === "1"} />;
}
function Lesson({ id, review }: { id: string; review: boolean }) {
  const {
      tr,
      catalog,
      language,
      session,
      request,
      progress,
      saveProgress,
      error: catalogError,
      retry,
    } = useApp(),
    { width } = useWindowDimensions();
  const [document, setDocument] = useState<LessonContent | null>(null),
    [quizzes, setQuizzes] = useState<QuizMetadata[]>([]),
    [error, setError] = useState(""),
    [saveError, setSaveError] = useState(""),
    [busy, setBusy] = useState(false),
    [attempt, setAttempt] = useState(0);
  const [previewTopicId, setPreviewTopicId] = useState<string | null>(null);
  const discipline = catalog?.disciplines.find((d) =>
    d.topics.some((t) => t.id === previewTopicId || t.lessons.some((l) => l.id === id)));
  const topic = discipline?.topics.find((t) => t.id === previewTopicId || t.lessons.some((l) => l.id === id));
  const metadata = topic?.lessons.find((l) => l.id === id);
  const adminPreview = !!session?.user.isAdmin && (review || !metadata);
  const numbers = discipline ? numberTopics(discipline.topics) : new Map<string, string>();
  useEffect(() => {
    if (!catalog || adminPreview || !metadata) return;
    let active = true;
    content("lessons", catalog.cdnBaseUrl, id, metadata.language, metadata.version)
      .then((v) => {
        if (active) {
          setDocument(v);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    api<QuizMetadata[]>(`/lessons/${id}/quizzes?language=${metadata.language}`)
      .then((v) => {
        if (active) {
          setQuizzes(v);
          for (const q of v)
            content(
              "quizzes",
              catalog.cdnBaseUrl,
              q.id,
              q.language,
              q.version,
            ).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [catalog, metadata, id, language, attempt, adminPreview]);
  useEffect(() => {
    if (!catalog || !adminPreview) return;
    let active = true;
    request<{ topicId: string; translations: { language: string; version: number; content: unknown }[] }>(`/admin/lessons/${id}`)
      .then(result => {
        const versions = [...result.translations].sort((a, b) => b.version - a.version);
        const preferred = versions.find(t => t.language === language);
        const english = versions.find(t => t.language === "en");
        const latest = language === "fr" && english && (!preferred || english.version > preferred.version) ? english : preferred;
        if (!latest) throw new Error(tr("This lesson is not available in this language.", "Cette leçon n’est pas disponible dans cette langue."));
        const value = LessonContentSchema.parse(latest.content);
        if (active) { setDocument(value); setPreviewTopicId(result.topicId); setError(""); }
      }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [catalog, adminPreview, id, language, attempt, request, tr]);
  const completed = progress.some((p) => p.lessonId === id && p.completed);
  const save = async () => {
    if (!session) {
      router.push({
        pathname: "/sign-in",
        params: { returnTo: `/lesson/${id}` },
      });
      return;
    }
    setBusy(true);
    setSaveError("");
    try {
      await saveProgress(id, !completed);
    } catch (e) {
      setSaveError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Shell>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/")}
        style={{ alignSelf: "flex-start", marginBottom: 25 }}
      >
        <Label style={{ fontSize: 13, color: colors.muted }}>
          ← {tr("Back to the library", "Retour à la bibliothèque")}
        </Label>
      </Pressable>
      {catalogError ? (
        <ErrorBox message={catalogError} retry={retry} />
      ) : !catalog ? (
        <Loading />
      ) : !metadata && !adminPreview ? (
        <ErrorBox
          message={tr(
            "This lesson is not available in this language.",
            "Cette leçon n’est pas disponible dans cette langue.",
          )}
        />
      ) : error ? (
        <ErrorBox message={error} retry={() => setAttempt((v) => v + 1)} />
      ) : !document ? (
        <Loading />
      ) : (
        <View style={{ maxWidth: 780, alignSelf: "center", width: "100%" }}>
          <Label style={styles.eyebrow}>
            {discipline?.name.toLocaleUpperCase(language)}
            {adminPreview && ` · ${tr("EDITORIAL PREVIEW", "APERÇU ÉDITORIAL")}`}
          </Label>
          {session?.user.isAdmin && <EditorialCompleteBadge lessonId={id} />}
          {document.language !== language && <Label style={{ color: colors.muted, marginTop: 6 }}>
            {tr("Available in English while translation is pending.", "Disponible en anglais en attendant la traduction.")}
          </Label>}
          <MarkdownContent
            markdown={topic ? displayLessonTitle(document.title, topic.id, numbers) : document.title}
            accessibilityRole="header"
            base={catalog.cdnBaseUrl}
            compact
            textStyle={[
              styles.title,
              {
                fontFamily: "Display",
                fontSize: width < 700 ? 32 : 43,
                lineHeight: width < 700 ? 43 : 56,
              },
            ]}
            style={{ marginTop: 17 }}
          />
          <MarkdownContent markdown={document.summary} base={catalog.cdnBaseUrl} compact
            textStyle={styles.subtitle} style={{ marginTop: 15 }} />
          <DeleteControl kind="lessons" id={id} name={document.title} onDeleted={() => router.replace("/")} />
          <View
            style={{
              flexDirection: "row",
              gap: 18,
              marginTop: 24,
              paddingBottom: 25,
              borderBottomWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Label style={{ fontSize: 12, color: colors.muted }}>
              {document.minutes} {tr("min read", "min de lecture")}
            </Label>
            <Label style={{ fontSize: 12, color: colors.muted }}>
              {tr("Foundations", "Fondamentaux")}
            </Label>
            {completed && (
              <Label style={{ fontSize: 12, color: colors.green }}>
                ✓ {tr("Completed", "Terminée")}
              </Label>
            )}
          </View>
          <View style={{ marginTop: 15 }}>
            {document.blocks.map((block, index) =>
              block.type === "markdown" ? (
                <MarkdownContent key={index} markdown={block.markdown} base={catalog.cdnBaseUrl} />
              ) : block.type === "heading" ? (
                <MarkdownContent
                  key={index}
                  markdown={`## ${block.text}`} base={catalog.cdnBaseUrl}
                />
              ) : block.type === "paragraph" ? (
                <MarkdownContent
                  key={index}
                  markdown={block.text} base={catalog.cdnBaseUrl}
                  textStyle={{
                    fontSize: 17,
                    lineHeight: 31,
                    color: "#414C43",
                  }}
                />
              ) : block.type === "contextual-card" ? (
                <ContextualCard key={index} card={block} base={catalog.cdnBaseUrl} />
              ) : block.type === "callout" ? (
                <View
                  key={index}
                  style={{
                    padding: 24,
                    backgroundColor: "#E8EDDC",
                    borderRadius: 12,
                    marginVertical: 15,
                  }}
                >
                  <MarkdownContent markdown={block.title} base={catalog.cdnBaseUrl} compact textStyle={{ fontFamily: "Medium" }} />
                  <MarkdownContent markdown={block.text} base={catalog.cdnBaseUrl} style={{ marginTop: 8 }} textStyle={{ lineHeight: 27 }} />
                </View>
              ) : (
                <LessonImage
                  key={index}
                  base={catalog.cdnBaseUrl}
                  imageId={block.imageId}
                  alt={block.alt}
                  caption={block.caption}
                />
              ),
            )}
          </View>
          {document.sources.length > 0 ? <View
            style={{
              borderTopWidth: 1,
              borderColor: colors.line,
              paddingTop: 22,
              marginTop: 15,
              gap: 10,
            }}
          >
            <Label style={styles.eyebrow}>
              {tr(
                "SOURCES & FURTHER READING",
                "SOURCES ET LECTURES COMPLÉMENTAIRES",
              )}
            </Label>
            {document.sources.map((source, index) => (
              <View key={index} style={{ gap: 4 }}>
              {source.url ? <Pressable
                accessibilityRole="link"
                onPress={() =>
                  Linking.openURL(source.url!).catch((e) =>
                    setSaveError(e.message),
                  )
                }
              >
                <Label
                  style={{ fontSize: 13, textDecorationLine: "underline" }}
                >
                  {source.title} ↗
                </Label>
              </Pressable> : <Label style={{ fontSize: 13 }}>{source.title}</Label>}
              {source.locator ? <Label style={{ fontSize: 13, color: colors.muted }}>{source.locator}</Label> : null}
              </View>
            ))}
          </View> : null}
          {!adminPreview && <View
            style={{
              backgroundColor: "#E5EBD8",
              padding: 28,
              borderRadius: 15,
              marginTop: 35,
              gap: 15,
            }}
          >
            <Label display style={{ fontSize: 26, lineHeight: 35 }}>
              {tr(
                "Make your new knowledge stick.",
                "Ancrez vos nouvelles connaissances.",
              )}
            </Label>
            <Label style={{ color: colors.muted }}>
              {tr(
                "Reflect on what you learned, then put it into practice.",
                "Faites le point sur votre lecture, puis passez à la pratique.",
              )}
            </Label>
            <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
              <Button secondary disabled={busy} onPress={save}>
                {busy
                  ? tr("Saving…", "Enregistrement…")
                  : completed
                    ? tr("✓ Completed · Undo", "✓ Terminée · Annuler")
                    : tr("Mark as complete", "Marquer comme terminée")}
              </Button>
              {quizzes.map((q) => (
                <Button key={q.id} onPress={() => router.push({ pathname: "/quiz/[id]", params: { id: q.id, contentLanguage: q.language } })}>
                  {tr("Take the quiz", "Faire le quiz")} →
                </Button>
              ))}
            </View>
            {!quizzes.length && (
              <Label style={{ fontSize: 12, color: colors.muted }}>
                {tr(
                  "Quiz unavailable while offline.",
                  "Quiz indisponible hors ligne.",
                )}
              </Label>
            )}
            {!!saveError && <ErrorBox message={saveError} />}
          </View>}
          <LessonComments lessonId={id} privatePreview={!metadata} />
        </View>
      )}
    </Shell>
  );
}
