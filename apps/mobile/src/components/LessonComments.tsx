import { useEffect, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  LESSON_COMMENT_MAX_LENGTH,
  CommentFeedbackSchema,
  CommentTagSchema,
  LessonCommentPageSchema,
  LessonCommentSchema,
  type CommentTag,
  type LessonComment,
  type LessonCommentPage,
} from "@omnilient/contracts";
import { api, ApiError } from "../lib/client";
import { useApp } from "../lib/state";
import { Button, colors, ErrorBox, Label, styles } from "./ui";

const pageSize = 20;

export function LessonComments({ lessonId }: { lessonId: string }) {
  const { session } = useApp();
  // Remount all discussion state on account, permission or lesson changes.
  return <LessonDiscussion key={JSON.stringify([lessonId, session?.token, session?.user.isAdmin])} lessonId={lessonId} />;
}

function LessonDiscussion({ lessonId }: { lessonId: string }) {
  const { language, tr, session, request } = useApp();
  const path = `/lessons/${lessonId}/comments`;
  const adminPath = `/admin/lessons/${lessonId}/comments`;
  const admin = session?.user.isAdmin === true;
  const [page, setPage] = useState<LessonCommentPage | null>(null);
  const [draft, setDraft] = useState("");
  const [tag, setTag] = useState<CommentTag | null>(null);
  const [passage, setPassage] = useState("");
  const [feedback, setFeedback] = useState<ReturnType<typeof CommentFeedbackSchema.parse> | null>(null);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackRetry, setFeedbackRetry] = useState(0);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState<"post" | "more" | "delete" | "requeue" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const tagLabels: Record<CommentTag, string> = {
    accessibility_checking: tr("Accessibility", "Accessibilité"),
    educational_value_checking: tr("Educational value", "Valeur pédagogique"),
    fact_checking: tr("Fact checking", "Vérification des faits"),
  };

  useEffect(() => {
    let active = true;
    api<unknown>(`${path}?limit=${pageSize}`)
      .then((value) => {
        const result = LessonCommentPageSchema.parse(value);
        if (active) {
          setPage(result);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError(tr("Comments could not be loaded.", "Impossible de charger les commentaires."));
      });
    return () => { active = false; };
  }, [path, retry, tr]);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    let loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      try {
        const result = CommentFeedbackSchema.parse(await request<unknown>(adminPath));
        if (active) {
          setFeedback(result);
          setFeedbackError("");
        }
      } catch {
        if (active) {
          setFeedback(null);
          setFeedbackError(tr("Private feedback could not be loaded.", "Impossible de charger les remarques privées."));
        }
      } finally {
        loading = false;
      }
    };
    void refresh();
    const timer = setInterval(refresh, 60_000);
    return () => { active = false; clearInterval(timer); };
  }, [admin, adminPath, request, tr, feedbackRetry]);

  const privateFailure = (e: unknown, message: string) => {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) setFeedback(null);
    setFeedbackError(message);
    setFeedbackRetry(v => v + 1);
  };

  const post = async () => {
    if (pending || !draft.trim() || (tag ? !admin || !feedback : !page)) return;
    setPending("post");
    setError("");
    try {
      const value = await request<unknown>(path, { method: "POST", body: {
        body: draft.trim(),
        ...(tag ? { tag, ...(passage.trim() ? { passage: passage.trim() } : {}) } : {}),
      } });
      const comment = LessonCommentSchema.parse(value);
      if (tag) {
        setFeedbackRetry(v => v + 1);
        setPassage("");
      } else if (!comment.tag) {
        setPage((old) => old && { ...old, items: [comment, ...old.items] });
      }
      setDraft("");
    } catch (e) {
      if (tag) privateFailure(e, tr("Could not post private feedback.", "Impossible de publier la remarque privée."));
      else setError((e as Error).message);
    } finally {
      setPending(null);
    }
  };

  const more = async () => {
    if (!page?.nextCursor || pending) return;
    setPending("more");
    setError("");
    try {
      const value = await api<unknown>(`${path}?limit=${pageSize}&cursor=${encodeURIComponent(page.nextCursor)}`);
      const next = LessonCommentPageSchema.parse(value);
      setPage((old) => old && {
        items: [...old.items, ...next.items.filter((item) => !old.items.some((comment) => comment.id === item.id))],
        nextCursor: next.nextCursor,
      });
    } catch {
      setError(tr("More comments could not be loaded.", "Impossible de charger plus de commentaires."));
    } finally {
      setPending(null);
    }
  };

  const remove = async (id: string) => {
    if (pending) return;
    setPending("delete");
    setError("");
    try {
      await request(`${path}/${id}`, { method: "DELETE" });
      setPage((old) => old && { ...old, items: old.items.filter((item) => item.id !== id) });
      setConfirmId(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(null);
    }
  };

  const requeue = async (comment: LessonComment) => {
    if (!admin || !feedback || pending) return;
    setPending("requeue");
    try {
      const value = await request<unknown>(`${adminPath}/${comment.id}`, {
        method: "PATCH",
        body: { expectedRevision: feedback.revision, reason: null },
      });
      const updated = LessonCommentSchema.parse(value);
      setFeedback(old => old && { ...old, items: old.items.map(item => item.id === updated.id ? updated : item) });
    } catch (e) {
      privateFailure(e, tr("Could not return feedback to the queue. Refresh and retry.", "Impossible de remettre la remarque en attente. Actualisez et réessayez."));
    } finally {
      setPending(null);
    }
  };

  const renderComment = (comment: LessonComment) => (
    <View key={comment.id} style={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 16, gap: 7 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 8 }}>
        <Label style={{ fontFamily: "Medium" }}>{comment.author.name}</Label>
        <Label style={{ color: colors.muted, fontSize: 12 }}>
          {new Date(comment.createdAt).toLocaleString(language, { dateStyle: "medium", timeStyle: "short" })}
        </Label>
      </View>
      {comment.tag && (
        <View style={{ gap: 4 }}>
          <Label style={{ fontFamily: "Medium", color: colors.green }}>{tagLabels[comment.tag]}</Label>
          <Label style={{ color: colors.muted, fontSize: 13 }}>
            {comment.status === "dismissed" ? tr("Dismissed · Closed", "Écartée · Clôturée") :
              comment.status === "implemented" ? tr("Implemented · Handled", "Mise en œuvre · Traitée") :
              comment.status === "needs_review" ? tr("Needs human review · Unhandled", "Examen humain requis · Non traitée") :
                tr("Pending · Unhandled", "En attente · Non traitée")}
            {comment.implementedRevision ? ` · ${tr("Revision", "Révision")} ${comment.implementedRevision}` : ""}
          </Label>
          {!!comment.passage && <Label style={{ color: colors.muted }}>{comment.passage}</Label>}
        </View>
      )}
      <Label style={{ lineHeight: 26 }}>{comment.body}</Label>
      {!!comment.reviewReason && <Label style={{ color: "#885B27" }}>{tr("Reason for review", "Motif de l’examen")} · {comment.reviewReason === "Author no longer has admin access." ? tr(comment.reviewReason, "L’auteur a perdu ses droits d’administration.") : comment.reviewReason}</Label>}
      {!!comment.decisionReason && <Label style={{ color: colors.muted }}>{tr("Decision", "Décision")} · {comment.decisionReason === "Replaced by an administrator's adopted request." ? tr(comment.decisionReason, "Demande remplacée par celle d’un administrateur.") : comment.decisionReason}</Label>}
      {comment.tag && !comment.handled && (
        <Pressable accessibilityRole="link" onPress={() => router.push("/reviews")}>
          <Label style={{ color: colors.green, textDecorationLine: "underline" }}>
            {tr("Manage in Reviews", "Gérer dans Révisions")}
          </Label>
        </Pressable>
      )}
      {comment.status === "needs_review" && !comment.requiresAdoption && (
        <Button secondary disabled={!!pending} style={{ alignSelf: "flex-start" }} onPress={() => requeue(comment)}>
          {tr("Return to pending", "Remettre en attente")}
        </Button>
      )}
      {!comment.tag && (session?.user.id === comment.author.id || admin) && (
        confirmId === comment.id ? (
          <View style={{ gap: 6 }}>
            <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{tr("Delete this comment?", "Supprimer ce commentaire ?")}</Label>
            <View style={{ flexDirection: "row", gap: 16 }}>
              <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => remove(comment.id)}>
                <Label style={{ color: "#9B2F2F", fontFamily: "Medium" }}>{pending === "delete" ? tr("Deleting…", "Suppression…") : tr("Confirm delete", "Confirmer")}</Label>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => setConfirmId(null)}><Label>{tr("Cancel", "Annuler")}</Label></Pressable>
            </View>
          </View>
        ) : (
          <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => setConfirmId(comment.id)} style={{ alignSelf: "flex-start" }}>
            <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{tr("Delete", "Supprimer")}</Label>
          </Pressable>
        )
      )}
    </View>
  );

  return (
    <View style={{ marginTop: 40, paddingTop: 28, borderTopWidth: 1, borderColor: colors.line, gap: 18 }}>
      <Label display accessibilityRole="header" style={{ fontSize: 26, lineHeight: 35 }}>
        {tr("Comments", "Commentaires")}
      </Label>
      {session ? (
        <View style={{ gap: 10 }}>
          {admin && (
            <View style={{ gap: 8 }}>
              <Label style={{ fontFamily: "Medium" }}>{tr("Comment type", "Type de commentaire")}</Label>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {[null, ...CommentTagSchema.options].map(option => (
                  <Pressable key={option ?? "public"} accessibilityRole="button" accessibilityState={{ selected: tag === option }}
                    disabled={!!pending || (!!option && !feedback)} onPress={() => setTag(option)}
                    style={{ borderWidth: 1, borderColor: tag === option ? colors.green : colors.line, borderRadius: 10, padding: 10, backgroundColor: tag === option ? colors.lime : colors.paper }}>
                    <Label style={{ fontSize: 13 }}>{option ? tagLabels[option] : tr("Public · Untagged", "Public · Sans étiquette")}</Label>
                  </Pressable>
                ))}
              </View>
              {tag && <TextInput accessibilityLabel={tr("Passage (optional)", "Passage (facultatif)")}
                placeholder={tr("Passage or section (optional)", "Passage ou section (facultatif)")}
                placeholderTextColor={colors.muted} maxLength={500} value={passage} onChangeText={setPassage} style={styles.input} />}
              {tag && <Label style={{ color: colors.muted }}>{tr("This feedback is visible only to admins.", "Cette remarque est visible uniquement par les administrateurs.")}</Label>}
            </View>
          )}
          <TextInput
            accessibilityLabel={tr("Write a comment", "Écrire un commentaire")}
            placeholder={tr("Share a question or thought about this lesson…", "Partagez une question ou une réflexion sur cette leçon…")}
            placeholderTextColor={colors.muted}
            multiline
            maxLength={LESSON_COMMENT_MAX_LENGTH}
            value={draft}
            onChangeText={setDraft}
            editable={pending !== "post"}
            style={[styles.input, { minHeight: 105, textAlignVertical: "top" }]}
          />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <Label style={{ color: colors.muted, fontSize: 12 }}>{draft.length}/{LESSON_COMMENT_MAX_LENGTH}</Label>
            <Button disabled={!draft.trim() || !!pending || (tag ? !feedback : !page)} onPress={post}>
              {pending === "post" ? tr("Posting…", "Publication…") : tag ? tr("Post private feedback", "Publier la remarque privée") : tr("Post comment", "Publier")}
            </Button>
          </View>
        </View>
      ) : (
        <Button secondary style={{ alignSelf: "flex-start" }} onPress={() => router.push({
          pathname: "/sign-in",
          params: { returnTo: `/lesson/${lessonId}` },
        })}>
          {tr("Sign in to comment", "Connectez-vous pour commenter")}
        </Button>
      )}
      {!page && !error && <Label style={{ color: colors.muted }}>{tr("Loading comments…", "Chargement des commentaires…")}</Label>}
      {!!error && <ErrorBox message={error} retry={!page ? () => { setError(""); setRetry((v) => v + 1); } : undefined} />}
      {page?.items.length === 0 && !page.nextCursor && (
        <Label style={{ color: colors.muted }}>{tr("Be the first to comment.", "Soyez la première personne à commenter.")}</Label>
      )}
      {page?.items.filter(comment => !comment.tag).map(renderComment)}
      {!!page?.nextCursor && (
        <Button secondary disabled={!!pending} onPress={more}>
          {pending === "more" ? tr("Loading…", "Chargement…") : tr("Load more comments", "Voir plus de commentaires")}
        </Button>
      )}
      {admin && (
        <View style={{ gap: 16, marginTop: 14, paddingTop: 18, borderTopWidth: 1, borderColor: colors.line }}>
          <Label display accessibilityRole="header" style={{ fontSize: 22 }}>{tr("Private editorial feedback", "Remarques éditoriales privées")}</Label>
          {!!feedbackError && <ErrorBox message={feedbackError} retry={() => setFeedbackRetry(v => v + 1)} />}
          {!feedback && !feedbackError && <Label style={{ color: colors.muted }}>{tr("Loading feedback…", "Chargement des remarques…")}</Label>}
          {feedback && feedback.items.length === 0 && <Label style={{ color: colors.muted }}>{tr("No tagged feedback yet.", "Aucune remarque étiquetée pour l’instant.")}</Label>}
          {feedback?.items.filter(comment => comment.tag).map(renderComment)}
        </View>
      )}
    </View>
  );
}
