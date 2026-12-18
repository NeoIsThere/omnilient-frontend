import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Pressable, TextInput, View } from "react-native";
import { LESSON_COMMENT_MAX_LENGTH, ReviewDashboardSchema, type LessonComment } from "@omnilient/contracts";
import { Shell } from "../components/Shell";
import { Button, colors, ErrorBox, Label, Loading, styles } from "../components/ui";
import { useApp } from "../lib/state";
import { ApiError } from "../lib/client";

type Dashboard = ReturnType<typeof ReviewDashboardSchema.parse>;
type Mutation = (path: string, method: "PATCH" | "POST", body: object) => Promise<void>;

function RequestRow({ comment, revision, busy, mutate }: {
  comment: LessonComment; revision: number; busy: boolean; mutate: Mutation;
}) {
  const { tr } = useApp();
  const [action, setAction] = useState<"dismiss" | "adopt" | null>(null);
  const [text, setText] = useState("");
  const path = `/admin/lessons/${comment.lessonId}/comments/${comment.id}`;
  const held = comment.status === "needs_review";
  const labels = {
    accessibility_checking: tr("Accessibility", "Accessibilité"),
    educational_value_checking: tr("Educational value", "Valeur pédagogique"),
    fact_checking: tr("Fact checking", "Vérification des faits"),
  };
  const submit = () => {
    const detail = action === "dismiss" ? { reason: text.trim() } : { body: text.trim() };
    return mutate(path + "/decision", "POST", { action, expectedRevision: revision, ...detail });
  };
  const prompt = action === "dismiss"
    ? tr("Reason for dismissal", "Motif du rejet")
    : tr("Request to implement", "Demande à mettre en œuvre");
  return (
    <View style={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 16, gap: 9 }}>
      <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <Label style={{ fontFamily: "Medium" }}>{comment.tag && labels[comment.tag]}</Label>
        <Label style={{ color: held ? "#86511B" : colors.green, fontSize: 13 }}>
          {held ? tr("Needs review", "À examiner") : tr("Pending", "En attente")}
        </Label>
        <Label style={{ color: colors.muted, fontSize: 13 }}>{comment.author.name}</Label>
      </View>
      {!!comment.passage && <Label style={{ color: colors.muted }}>{comment.passage}</Label>}
      <Label>{comment.body}</Label>
      {!!comment.reviewReason && !(comment.requiresAdoption && comment.reviewReason === "Author no longer has admin access.") && <Label style={{ color: "#86511B" }}>{comment.reviewReason}</Label>}
      {comment.requiresAdoption && <Label style={{ color: "#86511B" }}>
        {tr("The author lost admin access. Adopt this request to authorize it.", "L’auteur a perdu ses droits d’administration. Reprenez cette demande pour l’autoriser.")}
      </Label>}
      {action ? (
        <View style={{ gap: 10 }}>
          <Label style={{ fontFamily: "Medium" }}>{prompt}</Label>
          <TextInput accessibilityLabel={prompt} value={text} onChangeText={setText} multiline
            maxLength={action === "dismiss" ? 500 : LESSON_COMMENT_MAX_LENGTH} editable={!busy}
            style={[styles.input, { minHeight: 95, textAlignVertical: "top" }]} />
          {action === "adopt" && <Label style={{ color: colors.muted }}>
            {tr("The original stays in the history. Your wording will enter the queue under your name.",
              "L’original reste dans l’historique. Votre texte sera mis en attente sous votre nom.")}
          </Label>}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Button disabled={busy || !text.trim()} onPress={submit}>
              {action === "dismiss" ? tr("Confirm dismissal", "Confirmer le rejet") : tr("Adopt and queue", "Reprendre et mettre en attente")}
            </Button>
            <Button secondary disabled={busy} onPress={() => setAction(null)}>{tr("Cancel", "Annuler")}</Button>
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          {held && !comment.requiresAdoption && (
            <Button disabled={busy} onPress={() => mutate(path, "PATCH", { expectedRevision: revision, reason: null })}>
              {tr("Return to pending", "Remettre en attente")}
            </Button>
          )}
          <Button secondary disabled={busy} onPress={() => { setText(comment.body); setAction("adopt"); }}>
            {tr("Clarify or adopt", "Préciser ou reprendre")}
          </Button>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setText(""); setAction("dismiss"); }}
            style={{ padding: 10 }}>
            <Label style={{ color: "#9B2F2F" }}>{tr("Dismiss request", "Écarter la demande")}</Label>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function ReviewList() {
  const { language, request, tr } = useApp();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [pages, setPages] = useState<string[]>([""]);
  const [busy, setBusy] = useState(false);
  const loadPages = (next: string[]) => { setData(null); setError(""); setPages(next); };
  const refresh = () => loadPages([...pages]);

  useFocusEffect(useCallback(() => {
    let active = true;
    const cursor = pages[pages.length - 1];
    const url = "/admin/review-dashboard" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : "");
    request<unknown>(url).then(value => {
      const result = ReviewDashboardSchema.parse(value);
      if (active) { setError(""); setData(result); }
    }).catch(() => {
      if (active) {
        setData(null);
        setError(tr("Could not load reviews.", "Impossible de charger les révisions."));
      }
    });
    return () => { active = false; };
  }, [request, pages, tr]));

  const mutate: Mutation = async (path, method, body) => {
    if (busy) return;
    setBusy(true);
    try {
      await request(path, { method, body });
      refresh();
    } catch (e) {
      if (e instanceof ApiError && [401, 403].includes(e.status)) setData(null);
      setError(tr("Could not save this decision. Refresh to check the latest state.",
        "Impossible d’enregistrer la décision. Actualisez pour vérifier l’état actuel."));
    } finally { setBusy(false); }
  };

  return (
    <View style={{ gap: 20, maxWidth: 820, width: "100%", alignSelf: "center" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center" }}>
        <Label display accessibilityRole="header" style={styles.title}>{tr("Editorial review", "Suivi éditorial")}</Label>
        <Button secondary disabled={busy} onPress={refresh}>{tr("Refresh", "Actualiser")}</Button>
      </View>
      {!!error && <ErrorBox message={error} retry={refresh} />}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <Label style={styles.subtitle}>
        {pages.length > 1 ? tr("No further requests.", "Aucune autre demande.") :
          tr("No open requests or failed publications.", "Aucune demande en cours ni publication en échec.")}
      </Label>}
      {data?.items.map(lesson => (
        <View key={lesson.id} style={[styles.card, { gap: 15, padding: 18 }]}>
          <View style={{ gap: 5 }}>
            <Label style={styles.eyebrow}>
              {lesson.published ? tr("Public", "Publique") : tr("Private", "Privée")}
              {" · "}{tr("Revision", "Révision")} {lesson.revision}{" · "}
              {lesson.completed ? tr("Admin requests only", "Demandes des administrateurs uniquement") :
                `${lesson.checks}/3 ${tr("checks", "contrôles")}`}
            </Label>
            <Label display accessibilityRole="header" style={{ fontSize: 23, lineHeight: 30 }}>
              {lesson.titles[language] || lesson.titles.en || lesson.titles.fr || lesson.id}
            </Label>
            <Label style={{ color: colors.muted, fontSize: 12 }}>{lesson.id}</Label>
          </View>
          {lesson.failedPublication && (
            <View style={{ gap: 8 }}>
              <Label style={{ color: "#9B2F2F" }}>{tr("Publication reached the three-attempt limit.", "La publication a atteint la limite de trois tentatives.")}</Label>
              <Button secondary disabled={busy} onPress={() => mutate(`/admin/lessons/${lesson.id}/reset-publication`, "POST", { expectedRevision: lesson.revision })}>
                {tr("Allow publication retries", "Autoriser de nouvelles tentatives")}
              </Button>
            </View>
          )}
          {lesson.comments.map(comment => (
            <RequestRow key={comment.id} comment={comment} revision={lesson.revision} busy={busy} mutate={mutate} />
          ))}
        </View>
      ))}
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        {pages.length > 1 && <Button secondary disabled={busy} onPress={() => loadPages(pages.slice(0, -1))}>
          {tr("Previous", "Précédent")}
        </Button>}
        {!!data?.nextCursor && <Button secondary disabled={busy} onPress={() => loadPages([...pages, data.nextCursor!])}>
          {tr("Next", "Suivant")}
        </Button>}
      </View>
    </View>
  );
}

export default function Reviews() {
  const { session, tr } = useApp();
  return <Shell>
    {session?.user.isAdmin ? <ReviewList key={session.token} /> :
      <Label>{tr("Admin access required.", "Accès réservé aux administrateurs.")}</Label>}
  </Shell>;
}
