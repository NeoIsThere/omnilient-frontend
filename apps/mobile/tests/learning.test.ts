import { test } from "node:test";
import assert from "node:assert/strict";
import type { Topic, Progress } from "@omnilient/contracts";
import { statistics, finalizationStatistics, orderedLessons, bookmark, percent, duration, readingWeeks } from "../src/lib/learning";

const topics = [
  { id: "c", parentId: "root", order: 2, isLesson: true, essential: true, lessons: [{ id: "two" }] },
  { id: "a", parentId: "root", order: 0, isLesson: true, lessons: [{ id: "one" }] },
  { id: "b", parentId: "root", order: 1, isLesson: true, essential: true, implemented: true, lessons: [] },
  { id: "d", parentId: "root", order: 3, isLesson: true, lessons: [] },
  { id: "root", parentId: null, order: 0, isLesson: false, lessons: [] },
] as Topic[];
const records = [
  { lessonId: "one", completed: true, openedAt: "01", completedAt: "02", seconds: 45, correct: 7, answered: 8 },
  { lessonId: "two", completed: false, openedAt: "03", completedAt: null, seconds: 25, correct: 0, answered: 2 },
  { lessonId: "elsewhere", completed: true, openedAt: "05", completedAt: "06" },
] as Progress[];

test("chapter and discipline include planned and private slots and question-weighted accuracy", () => {
  const { all, byTopic } = statistics(topics, records);
  assert.deepEqual(all, { total: 4, implemented: 3, essential: 2, done: 1, starsDone: 0, essentialRemainingSeconds: 2160, seconds: 70, correct: 7, answered: 10 });
  assert.deepEqual(byTopic.get("root"), all);
  assert.equal(percent(all.correct, all.answered), 70);
  assert.equal(percent(0, 0), 0);
  assert.equal(percent(1, 1054), 0.1);
  assert.equal(percent(209, 210), 99.5);
  assert.equal(percent(1053, 1054), 99.9);
  assert.equal(duration(3780), "1 h 3 min");
});

test("remaining Essentials reading time includes every planned slot and follows completed lessons", () => {
  const curriculum = [
    { ...topics[0], lessons: [{ ...topics[0].lessons[0], minutes: 10 }] },
    topics[1],
    topics[2],
    { ...topics[3], essential: true, implemented: false },
    topics[4],
  ];
  const initial = statistics(curriculum, records).all;
  assert.equal(initial.essential, 3);
  assert.equal(initial.essentialRemainingSeconds, 15 * 60 + 2 * 18 * 60);

  const finished = records.map(p => p.lessonId === "two" ? { ...p, completed: true } : p);
  const { all, byTopic } = statistics(curriculum, finished);
  assert.equal(all.starsDone, 1);
  assert.equal(all.essentialRemainingSeconds, 2 * 18 * 60);
  assert.equal(byTopic.get("root")?.essentialRemainingSeconds, all.essentialRemainingSeconds);
  assert.equal(byTopic.get("c")?.essentialRemainingSeconds, 0);
});

test("weekly reading pace rounds up the remaining completion time", () => {
  const seconds = 12 * 3600;
  assert.equal(readingWeeks(seconds, 1), 12);
  assert.equal(readingWeeks(seconds, 2), 6);
  assert.equal(readingWeeks(seconds, 5), 3);
  assert.equal(readingWeeks(seconds, 20), 1);
  assert.equal(readingWeeks(0, 2), 0);
});

test("resume only the latest visit and never reopen an older unfinished lesson", () => {
  assert.deepEqual(bookmark(topics, records), { resume: "two", last: "one" });
  const finished = records.map(p => p.lessonId === "two" ? { ...p, completed: true, completedAt: "04" } : p);
  assert.deepEqual(bookmark(topics, finished), { resume: undefined, last: "two" });
  assert.equal(bookmark(topics, [{ ...records[0], openedAt: "07" }, records[1]]).resume, undefined);
});

test("next follows curriculum order and skips unreadable lessons", () => {
  const sequence = orderedLessons(topics);
  assert.deepEqual(sequence.map(l => l.id), ["one", "two"]);
  assert.equal(sequence.find(l => l.essential)?.id, "two");
});


test("editorial finalization uses topic IDs and includes planned lessons in all denominators", () => {
  const { all, byTopic } = finalizationStatistics(topics, new Set(["c", "outside"]));
  assert.deepEqual(all, { total: 4, done: 1, essential: 2, starsDone: 1 });
  assert.deepEqual(byTopic.get("root"), all);
  assert.deepEqual(byTopic.get("a"), { total: 1, done: 0, essential: 0, starsDone: 0 });
  assert.deepEqual(byTopic.get("b"), { total: 1, done: 0, essential: 1, starsDone: 0 });
  assert.deepEqual(statistics(topics, records).all.done, 1);
  assert.equal(finalizationStatistics(topics, new Set()).all.done, 0);
});
