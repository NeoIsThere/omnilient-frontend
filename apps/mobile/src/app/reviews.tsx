import { useCallback, useState } from "react";
import { Link, useFocusEffect } from "expo-router";
import { View } from "react-native";
import { ReviewDashboardSchema, type LessonComment } from "@omnilient/contracts";
import { Shell } from "../components/Shell";
import { EditorialBody, EditorialTag } from "../components/EditorialComment";
import { Button, colors, ErrorBox, Label, Loading, styles } from "../components/ui";
import { useApp } from "../lib/state";
import { ApiError } from "../lib/client";

type ReviewLesson = ReturnType<typeof ReviewDashboardSchema.parse>["items"][number];

function RequestRow({ comment }: { comment: LessonComment }) {
  const { tr } = useApp();
  return <View style={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 16, gap: 9 }}>
    <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
      {comment.tag && <EditorialTag tag={comment.tag} />}
      <Label style={{ color: colors.green, fontSize: 13 }}>{tr("Pending", "En attente")}</Label>
      <Label style={{ color: colors.muted, fontSize: 13 }}>{comment.author.name}</Label>
    </View>
    {!!comment.passage && <Label style={{ color: colors.muted }}>{comment.passage}</Label>}
    <EditorialBody body={comment.body} />
  </View>;
}

function ReviewList() {
  const { language, request, tr, catalog } = useApp();
  const [items, setItems] = useState<ReviewLesson[] | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const refresh = () => { setItems(null); setError(""); setReload(v => v + 1); };

  useFocusEffect(useCallback(() => {
    let active = true;
    const load = async () => {
      const lessons = new Map<string, ReviewLesson>();
      let cursor: string | null = null;
      do {
        const url = "/admin/review-dashboard" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : "");
        const page = ReviewDashboardSchema.parse(await request<unknown>(url));
        if (!active) return;
        page.items.forEach(lesson => lessons.set(lesson.id, lesson));
        cursor = page.nextCursor;
      } while (cursor);
      if (active) { setError(""); setItems([...lessons.values()]); }
    };
    void load().catch(() => {
      if (active) { setItems(null); setError(tr("Could not load reviews.", "Impossible de charger les révisions.")); }
    });
    return () => { active = false; };
  // The reload key deliberately invalidates the focused load after Refresh.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, reload, tr]));

  const resetPublication = async (lesson: ReviewLesson) => {
    if (busy) return;
    setBusy(true);
    try {
      await request(`/admin/lessons/${lesson.id}/reset-publication`, { method: "POST", body: { expectedRevision: lesson.revision } });
      refresh();
    } catch (e) {
      if (e instanceof ApiError && [401, 403].includes(e.status)) setItems(null);
      setError(tr("Could not reset publication. Refresh to check the latest state.", "Impossible de relancer la publication. Actualisez pour vérifier l’état actuel."));
    } finally { setBusy(false); }
  };

  const titleOf = (lesson: ReviewLesson) => lesson.titles[language] || lesson.titles.en || lesson.titles.fr || tr("Untitled lesson", "Leçon sans titre");
  const groups = new Map<string, { discipline: ReviewLesson["discipline"]; lessons: ReviewLesson[] }>();
  for (const lesson of items ?? []) {
    const group = groups.get(lesson.discipline.id) ?? { discipline: lesson.discipline, lessons: [] };
    group.lessons.push(lesson);
    groups.set(lesson.discipline.id, group);
  }
  const orderedGroups = [...groups.values()].sort((a, b) => a.discipline.order - b.discipline.order || a.discipline.id.localeCompare(b.discipline.id));

  return <View style={{ gap: 24, maxWidth: 850, width: "100%", alignSelf: "center" }}>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center" }}>
      <Label display accessibilityRole="header" style={styles.title}>{tr("Editorial review", "Suivi éditorial")}</Label>
      <Button secondary disabled={busy} onPress={refresh}>{tr("Refresh", "Actualiser")}</Button>
    </View>
    {!!error && <ErrorBox message={error} retry={refresh} />}
    {!items && !error && <Loading />}
    {items?.length === 0 && <Label style={styles.subtitle}>{tr("No pending requests or publications.", "Aucune demande ni publication en attente.")}</Label>}
    {orderedGroups.map(({ discipline, lessons }) => <View key={discipline.id} style={{ gap: 12 }}>
      <View style={{ backgroundColor: "#E5EBD8", borderRadius: 10, padding: 14, gap: 3 }}>
        <Label display accessibilityRole="header" style={{ fontSize: 24, lineHeight: 31 }}>
          {discipline.names[language] || discipline.names.en || discipline.names.fr || tr("Discipline", "Discipline")}
        </Label>
        <Label style={{ color: colors.muted, fontSize: 13 }}>{lessons.length} {tr("lessons", "leçons")} · {lessons.reduce((sum, lesson) => sum + lesson.comments.length, 0)} {tr("pending comments", "commentaires en attente")}</Label>
      </View>
      {lessons.sort((a, b) => titleOf(a).localeCompare(titleOf(b), language)).map(lesson => <View key={lesson.id} style={[styles.card, { gap: 15, padding: 18 }]}>
        <View style={{ gap: 5 }}>
          <Label style={styles.eyebrow}>
            {lesson.published ? tr("Public", "Publique") : tr("Private", "Privée")}
            {" · "}{tr("Revision", "Révision")} {lesson.revision}{" · "}
            {lesson.ready ? tr("Ready for publication", "Prête à être publiée") : lesson.completed ? tr("Review complete", "Révision terminée") : `${lesson.checks}/3 ${tr("checks", "contrôles")}`}
          </Label>
          <Link href={{ pathname: "/lesson/[id]", params: { id: lesson.id, review: "1" } }} style={{ color: colors.green, textDecorationLine: "underline", fontFamily: "Display", fontSize: 23, lineHeight: 31 }}>
            {catalog?.disciplines.find(d => d.id === lesson.discipline.id)?.topics.some(t => t.essential && t.lessons.some(l => l.id === lesson.id)) ? "★ " : ""}{titleOf(lesson)} ↗
          </Link>
        </View>
        {lesson.failedPublication && <View style={{ gap: 8 }}>
          <Label style={{ color: "#9B2F2F" }}>{tr("Publication reached the three-attempt limit.", "La publication a atteint la limite de trois tentatives.")}</Label>
          <Button secondary disabled={busy} onPress={() => resetPublication(lesson)}>{tr("Allow publication retries", "Autoriser de nouvelles tentatives")}</Button>
        </View>}
        {lesson.comments.map(comment => <RequestRow key={comment.id} comment={comment} />)}
      </View>)}
    </View>)}
  </View>;
}

export default function Reviews() {
  const { session, adminView, tr } = useApp();
  return <Shell>{adminView && session ? <ReviewList key={session.token} /> : <Label>{tr("Admin access required.", "Accès réservé aux administrateurs.")}</Label>}</Shell>;
}
