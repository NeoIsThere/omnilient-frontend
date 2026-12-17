import { useEffect, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  LESSON_COMMENT_MAX_LENGTH,
  LessonCommentPageSchema,
  LessonCommentSchema,
  type LessonCommentPage,
} from "@omnilient/contracts";
import { api } from "../lib/client";
import { useApp } from "../lib/state";
import { Button, colors, ErrorBox, Label, styles } from "./ui";

const pageSize = 20;

export function LessonComments({ lessonId }: { lessonId: string }) {
  const { language, tr, session, request } = useApp();
  const path = `/lessons/${lessonId}/comments`;
  const [page, setPage] = useState<LessonCommentPage | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState<"post" | "more" | "delete" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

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

  const post = async () => {
    if (!page || pending || !draft.trim()) return;
    setPending("post");
    setError("");
    try {
      const value = await request<unknown>(path, { method: "POST", body: { body: draft.trim() } });
      const comment = LessonCommentSchema.parse(value);
      setPage((old) => old && { ...old, items: [comment, ...old.items] });
      setDraft("");
    } catch (e) {
      setError((e as Error).message);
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

  return (
    <View style={{ marginTop: 40, paddingTop: 28, borderTopWidth: 1, borderColor: colors.line, gap: 18 }}>
      <Label display accessibilityRole="header" style={{ fontSize: 26, lineHeight: 35 }}>
        {tr("Comments", "Commentaires")}
      </Label>
      {session ? (
        <View style={{ gap: 10 }}>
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
            <Button disabled={!draft.trim() || !!pending || !page} onPress={post}>
              {pending === "post" ? tr("Posting…", "Publication…") : tr("Post comment", "Publier")}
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
      {page?.items.map((comment) => (
        <View key={comment.id} style={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 16, gap: 7 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 8 }}>
            <Label style={{ fontFamily: "Medium" }}>{comment.author.name}</Label>
            <Label style={{ color: colors.muted, fontSize: 12 }}>
              {new Date(comment.createdAt).toLocaleString(language, { dateStyle: "medium", timeStyle: "short" })}
            </Label>
          </View>
          <Label style={{ lineHeight: 26 }}>{comment.body}</Label>
          {(session?.user.id === comment.author.id || session?.user.isAdmin) && (
            confirmId === comment.id ? (
              <View style={{ gap: 6 }}>
                <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{tr("Delete this comment?", "Supprimer ce commentaire ?")}</Label>
                <View style={{ flexDirection: "row", gap: 16 }}>
                  <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => remove(comment.id)}>
                    <Label style={{ color: "#9B2F2F", fontFamily: "Medium" }}>
                      {pending === "delete" ? tr("Deleting…", "Suppression…") : tr("Confirm delete", "Confirmer")}
                    </Label>
                  </Pressable>
                  <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => setConfirmId(null)}>
                    <Label>{tr("Cancel", "Annuler")}</Label>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => setConfirmId(comment.id)} style={{ alignSelf: "flex-start" }}>
                <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{tr("Delete", "Supprimer")}</Label>
              </Pressable>
            )
          )}
        </View>
      ))}
      {!!page?.nextCursor && (
        <Button secondary disabled={!!pending} onPress={more}>
          {pending === "more" ? tr("Loading…", "Chargement…") : tr("Load more comments", "Voir plus de commentaires")}
        </Button>
      )}
    </View>
  );
}
