import { test } from "node:test";
import assert from "node:assert/strict";
import type { Topic, Progress } from "@omnilient/contracts";
import { statistics, orderedLessons, bookmark, percent, duration } from "../src/lib/learning";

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
  assert.deepEqual(all, { total: 4, implemented: 3, essential: 2, done: 1, starsDone: 0, seconds: 70, correct: 7, answered: 10 });
  assert.deepEqual(byTopic.get("root"), all);
  assert.equal(percent(all.correct, all.answered), 70);
  assert.equal(percent(0, 0), 0);
  assert.equal(percent(1, 1054), 0.1);
  assert.equal(percent(209, 210), 99.5);
  assert.equal(percent(1053, 1054), 99.9);
  assert.equal(duration(3780), "1 h 3 min");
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
