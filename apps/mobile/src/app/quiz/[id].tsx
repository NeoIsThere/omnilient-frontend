import React, { useEffect, useState } from "react";
import { Modal, Pressable, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type {
  GradeResult,
  QuizContent,
  QuizMetadata,
} from "@omnilient/contracts";
import { markdownPlainText } from "@omnilient/contracts";
import { MarkdownContent } from "../../components/MarkdownContent";
import { orderedLessons } from "../../lib/learning";
import { useLearningTime } from "../../lib/use-learning-time";
import { useApp } from "../../lib/state";
import { api, content } from "../../lib/client";
import { Shell } from "../../components/Shell";
import { DeleteControl } from "../../components/DeleteControl";
import {
  Button,
  colors,
  ErrorBox,
  Label,
  Loading,
  styles,
} from "../../components/ui";
export default function QuizRoute() {
  const { id, contentLanguage } = useLocalSearchParams<{ id: string; contentLanguage?: string }>();
  const { language, session, adminView } = useApp();
  return <Quiz key={`${session?.user.id}:${id}:${language}:${contentLanguage ?? ""}:${adminView}`} id={id} contentLanguage={contentLanguage === "en" || contentLanguage === "fr" ? contentLanguage : language} />;
}
function Quiz({ id, contentLanguage }: { id: string; contentLanguage: "en" | "fr" }) {
  const {
    tr,
    language,
    catalog,
    session, adminView,
    request, refreshProgress, setNotice,
    error: catalogError,
    retry,
  } = useApp();
  const [quiz, setQuiz] = useState<QuizContent | null>(null),
    [metadata, setMetadata] = useState<QuizMetadata | null>(null),
    [responses, setResponses] = useState<Record<string, string>>({}),
    [result, setResult] = useState<GradeResult | null>(null),
    [error, setError] = useState(""),
    [submitError, setSubmitError] = useState(""),
    [busy, setBusy] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!catalog) return;
    let active = true;
    api<QuizMetadata>(`/quizzes/${id}?language=${contentLanguage}`)
      .then(async (m) => {
        const q = await content(
          "quizzes",
          catalog.cdnBaseUrl,
          id,
          m.language,
          m.version,
        );
        if (q.quizVersion !== m.quizVersion)
          throw new Error("Quiz version does not match its metadata.");
        if (active) {
          setMetadata(m);
          setQuiz(q);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id, contentLanguage, catalog, attempt]);
  const activity = useLearningTime(!adminView && quiz ? metadata?.lessonId : undefined);
  const [dialog, setDialog] = useState(false);
  const discipline = catalog?.disciplines.find(d => d.topics.some(t => t.lessons.some(l => l.id === metadata?.lessonId)));
  const sequence = discipline ? orderedLessons(discipline.topics) : [];
  const current = sequence.findIndex(l => l.id === metadata?.lessonId);
  const following = current < 0 ? [] : sequence.slice(current + 1);
  const next = following[0], essential = following.find(l => l.essential);
  const go = (lessonId: string) => {
    setDialog(false);
    router.replace(`/lesson/${lessonId}`);
  };
  const answered =
    quiz?.questions.filter((q) => responses[q.id]?.trim()).length || 0;
  const submit = async () => {
    if (!session) {
      router.push({
        pathname: "/sign-in",
        params: { returnTo: `/quiz/${id}?contentLanguage=${contentLanguage}` },
      });
      return;
    }
    if (!quiz || busy) return;
    setBusy(true);
    setSubmitError("");
    try {
      const graded = await request<GradeResult & { passed: boolean }>("/me/attempts", {
          method: "POST",
          body: {
            quizId: quiz.quizId,
            version: quiz.quizVersion,
            language: quiz.language,
            contentVersion: quiz.version,
            responses: quiz.questions.map((q) => ({
              questionId: q.id,
              response: responses[q.id],
            })),
          },
        });
      setResult(graded);
      setDialog(graded.passed && !adminView);
      refreshProgress().catch(() => setNotice(tr("Could not refresh progress.", "Impossible de charger la progression.")));
    } catch (e) {
      setSubmitError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Shell onActivity={activity}>
      <Modal visible={dialog} transparent animationType="fade" onRequestClose={() => setDialog(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(22,39,30,0.5)", alignItems: "center", justifyContent: "center", padding: 22 }}>
          <View accessibilityViewIsModal style={[styles.card, { width: "100%", maxWidth: 450, gap: 16, backgroundColor: "white" }]}>
            <Label style={styles.eyebrow}>✓ 100% · {tr("LESSON COMPLETE", "LEÇON TERMINÉE")}</Label>
            <Label display style={{ fontSize: 24, lineHeight: 32 }}>{next ? tr("Where to next?", "Et maintenant ?") : tr("You reached the last available lesson.", "Vous avez atteint la dernière leçon disponible.")}</Label>
            {next && <Button onPress={() => go(next.id)}>{tr("Next lesson", "Leçon suivante")} →</Button>}
            {essential && <Button secondary onPress={() => go(essential.id)}>★ {tr("Next Essentials", "Prochaine essentielle")} →</Button>}
            {!next && discipline && <Button onPress={() => { setDialog(false); router.replace(`/discipline/${discipline.id}`); }}>{discipline.name}</Button>}
            <Pressable accessibilityRole="button" onPress={() => setDialog(false)}><Label style={{ textAlign: "center" }}>{tr("Review answers", "Revoir les réponses")}</Label></Pressable>
          </View>
        </View>
      </Modal>
      <View style={{ maxWidth: 780, width: "100%", alignSelf: "center" }}>
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            router.push(metadata ? `/lesson/${metadata.lessonId}` : "/")
          }
          style={{ alignSelf: "flex-start", marginBottom: 25 }}
        >
          <Label style={{ fontSize: 13, color: colors.muted }}>
            ← {tr("Back to the lesson", "Retour à la leçon")}
          </Label>
        </Pressable>
        {catalogError ? (
          <ErrorBox message={catalogError} retry={retry} />
        ) : error ? (
          <ErrorBox message={error} retry={() => setAttempt((v) => v + 1)} />
        ) : !quiz ? (
          <Loading />
        ) : (
          <>
            {quiz.language !== language && <Label style={{ color: colors.muted, marginBottom: 8 }}>
              {tr("Available in English while translation is pending.", "Disponible en anglais en attendant la traduction.")}
            </Label>}
            <Label style={styles.eyebrow}>
              {tr("A MOMENT TO REFLECT", "UN MOMENT POUR RÉFLÉCHIR")}
            </Label>
            <MarkdownContent
              markdown={quiz.title} base={catalog!.cdnBaseUrl} compact
              accessibilityRole="header"
              textStyle={[
                styles.title,
                { fontFamily: "Display", fontSize: 34, lineHeight: 44 },
              ]}
              style={{ marginTop: 15 }}
            />
            {sequence[current]?.essential && <Label style={styles.eyebrow}>★ {tr("ESSENTIAL", "ESSENTIELLE")}</Label>}
            <DeleteControl kind="quizzes" id={id} name={quiz.title} onDeleted={() => router.replace(metadata ? `/lesson/${metadata.lessonId}` : "/")} />
            <Label
              style={[styles.subtitle, { marginTop: 12, marginBottom: 27 }]}
            >
              {tr(
                "No rush. Connect the ideas and see what stays with you.",
                "Prenez votre temps. Reliez les idées et découvrez ce que vous retenez.",
              )}
            </Label>
            {result ? (
              <View
                style={{
                  backgroundColor: "#E5EBD8",
                  borderRadius: 15,
                  padding: 28,
                  marginBottom: 25,
                }}
              >
                <Label style={styles.eyebrow}>
                  {tr("QUIZ COMPLETE", "QUIZ TERMINÉ")}
                </Label>
                <Label
                  display
                  style={{ fontSize: 48, lineHeight: 65, marginTop: 10 }}
                >
                  {result.score}%
                </Label>
                <Label>
                  {result.correctCount} / {result.total}{" "}
                  {tr(
                    "correct · Attempt saved",
                    "bonnes réponses · Résultat enregistré",
                  )}
                </Label>
                <Label style={{ color: colors.muted, marginTop: 8 }}>
                  {tr(
                    "Review the explanations below. Every attempt is a chance to learn.",
                    "Consultez les explications ci-dessous. Chaque essai est une occasion d’apprendre.",
                  )}
                </Label>
              </View>
            ) : (
              <View style={{ marginBottom: 25 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <Label style={{ fontSize: 12, color: colors.muted }}>
                    {adminView ? tr("Questions answered", "Questions répondues") : tr("Your progress", "Votre progression")}
                  </Label>
                  <Label style={{ fontSize: 12 }}>
                    {answered} / {quiz.questions.length}
                  </Label>
                </View>
                <View
                  style={{
                    height: 5,
                    backgroundColor: colors.line,
                    borderRadius: 4,
                  }}
                >
                  <View
                    style={{
                      height: 5,
                      width: `${(answered / quiz.questions.length) * 100}%`,
                      backgroundColor: colors.green,
                      borderRadius: 4,
                    }}
                  />
                </View>
              </View>
            )}
            <View style={{ gap: 18 }}>
              {quiz.questions.map((q, index) => {
                const correction = result?.corrections.find(
                  (c) => c.questionId === q.id,
                );
                const answerLabel =
                  q.type === "multiple-choice"
                    ? q.options.find((o) => o.id === correction?.answer)?.text
                    : correction?.answer;
                return (
                  <View key={q.id} style={styles.card}>
                    <Label style={styles.eyebrow}>
                      {tr("QUESTION", "QUESTION")} {index + 1} ·{" "}
                      {q.type === "free-text"
                        ? tr("IN YOUR WORDS", "À VOUS DE RÉPONDRE")
                        : tr("CHOOSE ONE", "UN SEUL CHOIX")}
                    </Label>
                    <MarkdownContent
                      markdown={q.prompt}
                      base={catalog!.cdnBaseUrl}
                      compact
                      textStyle={{
                        fontFamily: "Display",
                        fontSize: 22,
                        lineHeight: 31,
                      }}
                      style={{ marginTop: 14, marginBottom: 18 }}
                    />
                    {q.type === "multiple-choice" ? (
                      <View style={{ gap: 9 }}>
                        {q.options.map((option, i) => {
                          const selected = responses[q.id] === option.id;
                          const correct = correction?.answer === option.id;
                          return (
                            <Pressable
                              key={option.id}
                              accessibilityRole="radio"
                              accessibilityState={{
                                checked: selected,
                                disabled: !!result || busy,
                              }}
                              disabled={!!result || busy}
                              onPress={() =>
                                setResponses((old) => ({
                                  ...old,
                                  [q.id]: option.id,
                                }))
                              }
                              style={{
                                padding: 14,
                                borderWidth: 1,
                                borderColor: correct
                                  ? "#6A8E54"
                                  : selected
                                    ? colors.green
                                    : colors.line,
                                borderRadius: 10,
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 13,
                                backgroundColor: correct
                                  ? "#ECF2E4"
                                  : selected
                                    ? "#F0F3EB"
                                    : "white",
                              }}
                            >
                              <View
                                style={{
                                  width: 26,
                                  height: 26,
                                  borderRadius: 13,
                                  borderWidth: 1,
                                  borderColor: selected
                                    ? colors.green
                                    : colors.line,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  backgroundColor: selected
                                    ? colors.green
                                    : "transparent",
                                }}
                              >
                                <Label
                                  style={{
                                    fontSize: 11,
                                    color: selected ? "white" : colors.muted,
                                  }}
                                >
                                  {String.fromCharCode(65 + i)}
                                </Label>
                              </View>
                              <MarkdownContent markdown={option.text} base={catalog!.cdnBaseUrl} compact
                                style={{ flex: 1 }} textStyle={{ fontSize: 14, lineHeight: 23 }} />
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : (
                      <TextInput
                        accessibilityLabel={markdownPlainText(q.prompt)}
                        editable={!result && !busy}
                        value={responses[q.id] || ""}
                        onChangeText={(value) =>
                          setResponses((old) => ({ ...old, [q.id]: value }))
                        }
                        placeholder={tr("Type your answer…", "Votre réponse…")}
                        placeholderTextColor={colors.muted}
                        autoCorrect={false}
                        maxLength={2000}
                        style={styles.input}
                      />
                    )}
                    {correction && (
                      <View
                        accessibilityRole="alert"
                        style={{
                          marginTop: 18,
                          padding: 17,
                          backgroundColor: correction.correct
                            ? "#EFF4E8"
                            : "#FCF0E7",
                          borderRadius: 10,
                        }}
                      >
                        <Label style={{ fontFamily: "Medium", fontSize: 14 }}>
                          {correction.correct
                            ? tr("✓ Correct", "✓ Bonne réponse")
                            : tr(
                                "A chance to learn",
                                "Une occasion d’apprendre",
                              )}
                        </Label>
                        {!correction.correct && (
                          <View style={{ marginTop: 6 }}>
                            <Label style={{ fontSize: 14 }}>{tr("Answer: ", "Réponse : ")}</Label>
                            {q.type === "free-text" ? <Label style={{ fontSize: 14 }}>{answerLabel}</Label>
                              : <MarkdownContent markdown={answerLabel || ""} base={catalog!.cdnBaseUrl} compact textStyle={{ fontSize: 14, lineHeight: 23 }} />}
                          </View>
                        )}
                        <MarkdownContent
                          markdown={correction.explanation}
                          base={catalog!.cdnBaseUrl}
                          compact
                          textStyle={{
                            fontSize: 13,
                            lineHeight: 22,
                            color: colors.muted,
                          }}
                          style={{ marginTop: 6 }}
                        />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
            {!!submitError && (
              <View style={{ marginTop: 20 }}>
                <ErrorBox message={submitError} />
              </View>
            )}
            <View style={{ marginTop: 25, gap: 12 }}>
              {!result ? (
                <>
                  <Button
                    disabled={busy || answered !== quiz.questions.length}
                    onPress={submit}
                  >
                    {busy
                      ? tr("Checking your answers…", "Vérification…")
                      : session
                        ? tr("Check my answers", "Vérifier mes réponses")
                        : tr(
                            "Sign in to save and check answers",
                            "Se connecter pour vérifier les réponses",
                          )}{" "}
                    →
                  </Button>
                  <Label
                    style={{
                      fontSize: 12,
                      color: colors.muted,
                      textAlign: "center",
                    }}
                  >
                    {tr(
                      "Answer every question before submitting. Switching language starts a new quiz.",
                      "Répondez à chaque question. Changer de langue recommence le quiz.",
                    )}
                  </Label>
                </>
              ) : (
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Button
                    onPress={() => {
                      setResult(null);
                      setResponses({});
                      setSubmitError("");
                    }}
                  >
                    {tr("Try again", "Réessayer")}
                  </Button>
                  <Button secondary onPress={() => router.push("/progress")}>
                    {adminView ? tr("View finalization", "Voir la finalisation") : tr("View my learning", "Mon apprentissage")} →
                  </Button>
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </Shell>
  );
}
