import type { Topic, Progress } from "@omnilient/contracts";
import { numberTopics } from "./topic-numbering";

export function percent(done: number, total: number) {
  if (!total || !done) return 0;
  if (done >= total) return 100;
  const value = 100 * done / total;
  if (value < 1) return Math.max(0.1, Math.round(value * 10) / 10);
  if (value > 99) return Math.min(99.9, Math.round(value * 10) / 10);
  return Math.round(value);
}

export function duration(seconds: number) {
  if (seconds < 60) return seconds + " s";
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? minutes + " min" : Math.floor(minutes / 60) + " h " + minutes % 60 + " min";
}

export const weeklyReadingHours = [1, 2, 3, 4, 5, 6, 7, 10, 14, 20];

export function readingWeeks(seconds: number, hoursPerWeek: number) {
  return Math.ceil(seconds / (hoursPerWeek * 3600));
}

// Curriculum order is depth-first. The API sorts by sibling order across all parents.
export function orderedLessons(topics: Topic[]) {
  const order = new Map([...numberTopics(topics).keys()].map((id, i) => [id, i]));
  return [...topics].sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity))
    .flatMap(t => [...t.lessons].sort((a,b) => a.order - b.order).map(l => ({ ...l, essential: t.essential })));
}

export function bookmark(topics: Topic[], progress: Progress[]) {
  const ids = new Set(topics.flatMap(t => t.lessons.map(l => l.id)));
  const relevant = progress.filter(p => ids.has(p.lessonId));
  const recent = relevant.filter(p => p.openedAt).sort((a,b) => b.openedAt!.localeCompare(a.openedAt!))[0];
  const last = relevant.filter(p => p.completed).sort((a,b) =>
    (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt))[0];
  return { resume: recent && !recent.completed ? recent.lessonId : undefined, last: last?.lessonId };
}

function empty() {
  return { total: 0, done: 0, essential: 0, starsDone: 0, essentialRemainingSeconds: 0, implemented: 0, seconds: 0, correct: 0, answered: 0 };
}
export type Stats = ReturnType<typeof empty>;

export function finalizationStatistics(topics: Topic[], finalizedTopicIds: ReadonlySet<string>) {
  const emptyCounts = () => ({ total: 0, done: 0, essential: 0, starsDone: 0 });
  const all = emptyCounts();
  const byTopic = new Map(topics.map(topic => [topic.id, emptyCounts()]));
  const parents = new Map(topics.map(topic => [topic.id, topic.parentId]));
  for (const topic of topics) {
    if (!topic.isLesson) continue;
    const finalized = finalizedTopicIds.has(topic.id);
    const targets = new Set([all]);
    let id: string | null | undefined = topic.id;
    while (id && byTopic.has(id) && !targets.has(byTopic.get(id)!)) {
      targets.add(byTopic.get(id)!);
      id = parents.get(id);
    }
    for (const counts of targets) {
      counts.total++;
      if (finalized) counts.done++;
      if (topic.essential) {
        counts.essential++;
        if (finalized) counts.starsDone++;
      }
    }
  }
  return { all, byTopic };
}

function estimatedReadingSeconds(topic: Topic) {
  const minutes = topic.lessons.find(l => Number.isFinite(l.minutes) && l.minutes > 0)?.minutes;
  // Allow extra time for understanding worked examples; planned lessons have no duration yet.
  return Math.round((minutes === undefined ? 18 : minutes * 1.5) * 60);
}

export function statistics(topics: Topic[], progress: Progress[]) {
  const all = empty();
  const byTopic = new Map(topics.map(t => [t.id, empty()]));
  const parents = new Map(topics.map(t => [t.id, t.parentId]));
  const byLesson = new Map(progress.map(p => [p.lessonId, p]));
  for (const t of topics) {
    if (!t.isLesson && !t.lessons.length) continue;
    const records = t.lessons.flatMap(l => byLesson.get(l.id) ?? []);
    const done = records.some(p => p.completed);
    const remaining = t.essential && !done ? estimatedReadingSeconds(t) : 0;
    const targets = new Set([all]);
    let id: string | null | undefined = t.id;
    while (id && byTopic.has(id) && !targets.has(byTopic.get(id)!)) {
      targets.add(byTopic.get(id)!);
      id = parents.get(id);
    }
    for (const s of targets) {
      s.total++;
      if (t.implemented ?? t.lessons.length > 0) s.implemented++;
      if (done) s.done++;
      if (t.essential) {
        s.essential++;
        if (done) s.starsDone++;
        s.essentialRemainingSeconds += remaining;
      }
      for (const p of records) {
        s.seconds += p.seconds ?? 0;
        s.correct += p.correct ?? 0;
        s.answered += p.answered ?? 0;
      }
    }
  }
  return { all, byTopic };
}
