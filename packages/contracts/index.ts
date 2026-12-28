import { z } from "zod";
import { markdownImages } from "./markdown";
export { parseMarkdown, markdownPlainText, scientificCallouts, markdownImageId, markdownImages, safeMarkdownLink, type MarkdownToken } from "./markdown";

export const LanguageSchema = z.enum(["en", "fr"]);
export type Language = z.infer<typeof LanguageSchema>;
export const IdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
export const VersionSchema = z.number().int().positive();
export const ImageIdSchema = IdSchema;
function scientificText(max: number, min = 1) {
  return z.string().trim().min(min).max(max).superRefine((value, ctx) => {
    for (const image of markdownImages(value)) if (!image.id || !image.alt)
      ctx.addIssue({ code: "custom", message: "Images require alt text and image:IMAGE_ID; upload image bytes separately." });
  });
}
/** Includes images in summaries, cards, quiz options and private feedback. */
export function richTextImageIds(value: unknown): string[] {
  const ids = new Set<string>();
  function visit(item: unknown) {
    if (typeof item === "string") for (const image of markdownImages(item)) { if (image.id) ids.add(image.id); }
    else if (Array.isArray(item)) item.forEach(visit);
    else if (item && typeof item === "object") Object.values(item).forEach(visit);
  }
  visit(value);
  return [...ids];
}
export const ContextualCardSourceSchema = z.object({
  title: z.string().trim().min(1).max(500),
  url: z.string().url().refine(value => value.startsWith("https://")).optional(),
  locator: z.string().trim().min(1).max(1000).optional(),
}).strict().refine(source => !!source.url || !!source.locator,
  "A card source needs an HTTPS URL or a PDF page/section locator");
export const ContextualCardSchema = z.object({
  type: z.literal("contextual-card"),
  subjectId: IdSchema,
  category: z.enum(["person", "place", "invention"]),
  categoryLabel: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().min(1).max(300),
  facts: z.array(z.object({
    label: z.string().trim().min(1).max(100),
    value: z.string().trim().min(1).max(400),
    detail: z.string().trim().min(1).max(400).optional(),
  }).strict()).min(1).max(6),
  overview: z.string().trim().min(1).max(3000).describe("Translated biography or overview of the subject"),
  relevanceLabel: z.string().trim().min(1).max(150),
  relevance: z.string().trim().min(1).max(2000).describe("Translated connection between this subject and the lesson"),
  source: ContextualCardSourceSchema.optional().describe("May be omitted while unchecked; required before fact-check completion"),
}).strict();
export type ContextualCardContent = z.infer<typeof ContextualCardSchema>;
export const MarkdownBlockSchema = z.object({
  type: z.literal("markdown"),
  markdown: z.string().trim().min(1).max(200000).superRefine((value, ctx) => {
    for (const image of markdownImages(value)) {
      if (!image.id || !image.alt) ctx.addIssue({ code: "custom", message: "Markdown images require alt text and image:IMAGE_ID, e.g. ![Description](image:diagram-one). Upload the image separately." });
    }
  }),
}).strict();
export const BlockSchema = z.discriminatedUnion("type", [
  MarkdownBlockSchema,
  ContextualCardSchema,
  z.object({ type: z.literal("heading"), text: scientificText(200000) }).strict(),
  z.object({ type: z.literal("paragraph"), text: scientificText(200000) }).strict(),
  z
    .object({ type: z.literal("callout"), title: scientificText(10000, 0), text: scientificText(200000, 0) })
    .strict(),
  z
    .object({
      type: z.literal("image"),
      imageId: ImageIdSchema,
      alt: z.string().trim().min(1).max(1000),
      caption: z.string().optional(),
    })
    .strict(),
]);
export const LessonContentSchema = z
  .object({
    schemaVersion: z.literal(1),
    lessonId: IdSchema,
    language: LanguageSchema,
    version: VersionSchema,
    title: z.string().min(1),
    summary: z.string(),
    minutes: z.number().int().positive(),
    blocks: z.array(BlockSchema).min(1).refine(
      blocks => blocks.filter(block => block.type === "contextual-card").length <= 1,
      "A lesson translation may contain at most one contextual card",
    ),
    sources: z.array(ContextualCardSourceSchema),
  })
  .strict();
export type LessonContent = z.infer<typeof LessonContentSchema>;
export function lessonImageIds(document: Pick<LessonContent, "blocks"> & Partial<Pick<LessonContent, "title" | "summary">>): string[] {
  return [...new Set([...document.blocks.flatMap(block => block.type === "image" ? [block.imageId] : []), ...richTextImageIds(document)])];
}
export function imageObjectKey(imageId: string) {
  return `images/${ImageIdSchema.parse(imageId)}`;
}
export function imageUrl(base: string, imageId: string) {
  return `${base.replace(/\/$/, "")}/${imageObjectKey(imageId)}`;
}

const OrderSchema = z.number().int().min(0).max(2147483647);
const NameSchema = z.string().trim().min(1).max(200);
function translations<T extends { language: Language }>(schema: z.ZodType<T>) {
  return z
    .array(schema)
    .min(1)
    .max(2)
    .refine(
      (items) => new Set(items.map((t) => t.language)).size === items.length,
      "Duplicate translation language",
    );
}
const TopicNameSchema = z
  .object({
    language: LanguageSchema,
    name: NameSchema.refine(
      (name) => !/^(?:Part\s+[IVXLCDM]+\s*[—-]\s*|\d+(?:\.\d+)+\.?\s+|\d+\.\s+)/i.test(name),
      "Enter the topic name without an outline number",
    ),
  })
  .strict();
export const CreateSubjectSchema = z
  .object({
    id: IdSchema.optional(),
    order: OrderSchema.default(0),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default("#DDE6D2"),
    symbol: z.string().min(1).max(10).default("◉"),
    translations: translations(
      z
        .object({
          language: LanguageSchema,
          name: NameSchema,
          description: z.string().max(5000).default(""),
        })
        .strict(),
    ),
  })
  .strict();
const TopicDescriptionSchema = z.string().max(5000).nullable();
export const CreateTopicSchema = z
  .object({
    id: IdSchema.optional(),
    subjectId: IdSchema,
    description: TopicDescriptionSchema.optional(),
    isEducationalValueVverified: z.boolean().default(false),
    parentId: IdSchema.nullable().default(null),
    isLesson: z.boolean().default(false),
    isPart: z.boolean().default(false),
    order: OrderSchema.default(0),
    translations: translations(TopicNameSchema),
  })
  .strict()
  .refine((topic) => !topic.isPart || (topic.parentId === null && !topic.isLesson),
    "A part must be a root heading, not a lesson");
export const EditTopicSchema = z
  .object({
    description: TopicDescriptionSchema.optional(),
    isEducationalValueVverified: z.boolean().optional(),
    parentId: IdSchema.nullable().optional(),
    isLesson: z.boolean().optional(),
    isPart: z.boolean().optional(),
    order: OrderSchema.optional(),
    translations: translations(TopicNameSchema).optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one topic field to edit",
  );
const CatalogSubjectTranslationSchema = z.tuple([NameSchema, z.string().max(5000)]);
export const CatalogUploadSchema = z.array(z.object({
  id: IdSchema,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  symbol: z.string().min(1).max(10),
  en: CatalogSubjectTranslationSchema,
  fr: CatalogSubjectTranslationSchema,
  topics: z.array(z.object({
    id: IdSchema,
    description: TopicDescriptionSchema.optional(),
    isEducationalValueVverified: z.boolean().default(false),
    parentId: IdSchema.nullable(),
    isLesson: z.boolean().default(false),
    isPart: z.boolean().default(false),
    en: TopicNameSchema.shape.name,
    fr: TopicNameSchema.shape.name,
  }).strict().refine(
    topic => !topic.isPart || (topic.parentId === null && !topic.isLesson),
    "A part must be a root heading, not a lesson",
  )).max(10000),
}).strict()).min(1).max(100);
const LessonDraftSchema = z
  .object({
    id: IdSchema.optional(),
    order: OrderSchema.default(0),
    publish: z.boolean().default(false),
    onlyIfEmpty: z.boolean().default(false),
    translations: translations(
      LessonContentSchema.omit({
        schemaVersion: true,
        lessonId: true,
        version: true,
      }).extend({
        title: scientificText(250),
        summary: scientificText(10000, 0),
        minutes: z.number().int().min(1).max(1440),
      }),
    ),
  })
  .strict();
const PublicQuestionSchema = z.discriminatedUnion("type", [
  z
    .object({
      id: IdSchema,
      type: z.literal("multiple-choice"),
      prompt: z.string(),
      options: z
        .array(z.object({ id: IdSchema, text: z.string() }).strict())
        .min(2),
    })
    .strict(),
  z
    .object({ id: IdSchema, type: z.literal("free-text"), prompt: z.string() })
    .strict(),
]);
// Strict objects deliberately reject answer keys anywhere in public quiz JSON.
export const QuizContentSchema = z
  .object({
    schemaVersion: z.literal(1),
    quizId: IdSchema,
    quizVersion: VersionSchema,
    language: LanguageSchema,
    version: VersionSchema,
    title: z.string(),
    questions: z.array(PublicQuestionSchema).min(1).max(100),
  })
  .strict()
  .superRefine((quiz, ctx) => {
    if (new Set(quiz.questions.map((q) => q.id)).size !== quiz.questions.length)
      ctx.addIssue({ code: "custom", message: "Duplicate question IDs" });
    for (const q of quiz.questions)
      if (
        q.type === "multiple-choice" &&
        new Set(q.options.map((o) => o.id)).size !== q.options.length
      )
        ctx.addIssue({ code: "custom", message: "Duplicate option IDs" });
  });
export type QuizContent = z.infer<typeof QuizContentSchema>;

const AuthorQuestionSchema = z.discriminatedUnion("type", [
  z.object({
    id: IdSchema,
    type: z.literal("multiple-choice"),
    prompt: scientificText(10000),
    options: z.array(z.object({ id: IdSchema, text: scientificText(4000), explanation: scientificText(10000).optional().describe("Optional private feedback for choosing this option; returned after submission only.") }).strict()).min(2).max(20),
    correctOptionId: IdSchema,
    explanation: scientificText(10000),
  }).strict(),
  z.object({
    id: IdSchema,
    type: z.literal("free-text"),
    prompt: scientificText(10000),
    acceptedAnswers: z.array(z.string().trim().min(1).max(2000)).min(1).max(50),
    explanation: scientificText(10000),
  }).strict(),
]);
export const QuizDraftSchema = z.object({
  id: IdSchema.optional(),
  translations: translations(z.object({
    language: LanguageSchema,
    title: scientificText(250),
    questions: z.array(AuthorQuestionSchema).min(1).max(100),
  }).strict()),
}).strict().superRefine((quiz, ctx) => {
  let canonical: string | undefined;
  for (const t of quiz.translations) {
    if (new Set(t.questions.map(q => q.id)).size !== t.questions.length)
      ctx.addIssue({ code: "custom", message: "Duplicate question IDs" });
    for (const q of t.questions) {
      if (q.type !== "multiple-choice") continue;
      const ids = q.options.map(o => o.id);
      if (new Set(ids).size !== ids.length)
        ctx.addIssue({ code: "custom", message: "Duplicate option IDs" });
      if (!ids.includes(q.correctOptionId))
        ctx.addIssue({ code: "custom", message: "Correct option must belong to the question" });
    }
    const shape = JSON.stringify(t.questions.map(q => ({
      id: q.id, type: q.type,
      options: q.type === "multiple-choice" ? q.options.map(o => o.id).sort() : [],
      correct: q.type === "multiple-choice" ? q.correctOptionId : null,
    })).sort((a, b) => a.id.localeCompare(b.id)));
    if (canonical !== undefined && canonical !== shape)
      ctx.addIssue({ code: "custom", message: "Translations must share question IDs, types, option IDs and correct option IDs" });
    canonical = shape;
  }
});
export type QuizDraft = z.infer<typeof QuizDraftSchema>;
export const CreateQuizSchema = QuizDraftSchema.safeExtend({ publish: z.boolean().default(false) });
export const CreateLessonSchema = LessonDraftSchema.extend({ quiz: QuizDraftSchema.optional() })
  .superRefine((lesson, ctx) => {
    const cards = lesson.translations.map(t => t.blocks.find(b => b.type === "contextual-card"));
    const first = cards[0];
    if (cards.some(card => card?.subjectId !== first?.subjectId || card?.category !== first?.category))
      ctx.addIssue({ code: "custom", message: "Translations must contain the same contextual card subject and category" });
    if (lesson.quiz && lesson.translations.map(t => t.language).sort().join() !==
      lesson.quiz.translations.map(t => t.language).sort().join())
      ctx.addIssue({ code: "custom", message: "Bundled lesson and quiz must have the same translation languages" });
  });
export const CreateLessonRequestSchema = CreateLessonSchema.safeExtend({ topicId: IdSchema });
export const CompleteReviewSchema = z.object({
  expectedRevision: VersionSchema,
  stage: z.enum(["education", "accessibility"]),
}).strict();
export const PublishLessonSchema = z.object({ expectedRevision: VersionSchema.optional() }).strict();
export const ReviseLessonSchema = z.object({
  expectedRevision: VersionSchema,
  implementedCommentIds: z.array(z.uuid()).min(1).optional(),
  reviewStage: z.enum(["education", "accessibility", "facts"]).optional(),
  translations: LessonDraftSchema.shape.translations,
  // Omit to preserve quizzes; [] retires all of them without deleting history.
  quizzes: z.array(QuizDraftSchema).max(10).optional(),
}).strict().superRefine((draft, ctx) => {
  const lessons = CreateLessonSchema.safeParse({ translations: draft.translations });
  if (!lessons.success) ctx.addIssue({ code: "custom", message: lessons.error.message });
  for (const quiz of draft.quizzes ?? []) {
    const bundle = CreateLessonSchema.safeParse({ translations: draft.translations, quiz });
    if (!bundle.success) ctx.addIssue({ code: "custom", message: bundle.error.message });
  }
});
export const SplitTopicSchema = z.object({
  expectedTitle: NameSchema,
  children: z.array(z.object({ id: IdSchema, description: TopicDescriptionSchema.optional(), isEducationalValueVverified: z.boolean().default(false), translations: translations(TopicNameSchema) }).strict()).min(2).max(12),
}).strict().refine(value => new Set(value.children.map(c => c.id)).size === value.children.length, "Child IDs must be unique");
const EvidenceSourceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("pdf"), title: z.string().trim().min(1).max(500), path: z.string().trim().min(1).max(1000), pages: z.array(VersionSchema).min(1).max(500), locator: z.string().trim().min(1).max(2000) }).strict(),
  z.object({ kind: z.literal("web"), title: z.string().trim().min(1).max(500), url: z.string().url().refine(v => v.startsWith("https://")), locator: z.string().trim().min(1).max(2000), accessedOn: z.iso.date() }).strict(),
]);
export const FactCheckSchema = z.object({
  expectedRevision: VersionSchema,
  reviewedLanguages: z.array(LanguageSchema).min(1).max(2),
  sourceMode: z.enum(["pdf", "web"]),
  reviewNotes: z.string().trim().min(1).max(10000),
  sources: z.array(EvidenceSourceSchema).min(1).max(100),
  claims: z.array(z.object({
    claim: z.string().trim().min(1).max(3000),
    action: z.enum(["verified", "corrected", "removed"]),
    sourceIndexes: z.array(z.number().int().nonnegative()).max(100),
    notes: z.string().trim().min(1).max(3000),
  }).strict()).min(1).max(3000),
  allClaimsResolved: z.literal(true),
}).strict().superRefine((report, ctx) => {
  if (new Set(report.reviewedLanguages).size !== report.reviewedLanguages.length)
    ctx.addIssue({ code: "custom", message: "Duplicate reviewed language" });
  if (report.sources.some(s => s.kind !== report.sourceMode))
    ctx.addIssue({ code: "custom", message: "Evidence must match the source mode" });
  if (report.claims.some(c => (c.action !== "removed" && !c.sourceIndexes.length) || c.sourceIndexes.some(i => i >= report.sources.length)))
    ctx.addIssue({ code: "custom", message: "Retained claims require valid source indexes" });
});
export const SubmissionSchema = z
  .object({
    quizId: IdSchema,
    version: VersionSchema,
    language: LanguageSchema,
    contentVersion: VersionSchema,
    responses: z
      .array(
        z
          .object({ questionId: IdSchema, response: z.string().max(2000) })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict();
export type Submission = z.infer<typeof SubmissionSchema>;
export interface Correction {
  questionId: string;
  correct: boolean;
  answer: string;
  explanation: string;
}
export interface GradeResult {
  score: number;
  correctCount: number;
  total: number;
  corrections: Correction[];
}
export interface LessonMetadata {
  id: string;
  topicId: string;
  order: number;
  title: string;
  summary: string;
  minutes: number;
  language: Language;
  version: number;
  isFactChecked?: boolean;
}
export interface Topic {
  essential?: boolean;
  implemented?: boolean;
  id: string;
  description: string | null;
  isEducationalValueVverified?: boolean;
  disciplineId: string;
  parentId: string | null;
  isLesson: boolean;
  isFactChecked?: boolean;
  isPart: boolean;
  name: string;
  order: number;
  lessons: LessonMetadata[];
}
export interface Discipline {
  id: string;
  name: string;
  description: string;
  color: string;
  symbol: string;
  topics: Topic[];
}
export interface Catalog {
  language: Language;
  cdnBaseUrl: string;
  disciplines: Discipline[];
}
export interface QuizMetadata {
  id: string;
  lessonId: string;
  quizVersion: number;
  language: Language;
  version: number;
  title: string;
}
export interface Progress {
  openedAt: string | null;
  completedAt: string | null;
  seconds: number;
  correct: number;
  answered: number;
  lessonId: string;
  completed: boolean;
  updatedAt: string;
}
export const LESSON_COMMENT_MAX_LENGTH = 2000;
// Only these three specialists participate in the publication round.
export const ReviewTagSchema = z.enum(["accessibility_checking", "topic_coverage_checking", "fact_checking"]);
export const CommentTagSchema = z.enum([...ReviewTagSchema.options, "educational_value_checking", "image_review"]);
export type CommentTag = z.infer<typeof CommentTagSchema>;
export const CreateLessonCommentSchema = z.object({
  tag: CommentTagSchema.optional(),
  passage: z.string().trim().min(1).max(500).optional(),
  body: z.string().trim().min(1).max(LESSON_COMMENT_MAX_LENGTH),
}).strict();
export const LessonCommentSchema = z.object({
  id: z.uuid(),
  lessonId: IdSchema,
  author: z.object({ id: z.uuid(), name: z.string() }),
  tag: CommentTagSchema.nullable().optional(),
  status: z.enum(["pending", "implemented", "skipped", "needs_review", "dismissed"]).nullable().optional(),
  requiresAdoption: z.boolean().optional(),
  decisionBy: z.uuid().nullable().optional(),
  decisionAt: z.iso.datetime().nullable().optional(),
  decisionReason: z.string().nullable().optional(),
  replacesCommentId: z.uuid().nullable().optional(),
  handled: z.boolean().optional(),
  handledAt: z.iso.datetime().nullable().optional(),
  implementedRevision: VersionSchema.nullable().optional(),
  reviewedRevision: VersionSchema.nullable().optional(),
  passage: z.string().nullable().optional(),
  reviewReason: z.string().nullable().optional(),
  issueKey: z.string().nullable().optional(),
  body: z.string(),
  createdAt: z.iso.datetime(),
});
export const SubmitCommentReviewSchema = z.object({
  expectedRevision: VersionSchema,
  tag: ReviewTagSchema,
  findings: z.array(z.object({
    issueKey: z.string().regex(/^[a-z0-9-]{1,100}$/),
    body: CreateLessonCommentSchema.shape.body,
    passage: z.string().trim().min(1).max(500).optional(),
    // Legacy reviewReason is accepted as a skip reason for in-flight clients.
    skipReason: z.string().trim().min(1).max(500).optional(),
    reviewReason: z.string().trim().min(1).max(500).optional(),
  }).strict()).max(100),
}).strict();
export const CommentDecisionSchema = z.object({
  expectedRevision: VersionSchema,
  reason: z.string().trim().min(1).max(500),
}).strict();
export const AdminCommentActionSchema = z.object({
  action: z.enum(["skip", "dismiss"]), expectedRevision: VersionSchema,
  reason: z.string().trim().min(1).max(500),
}).strict();
export const EditorialCompletionSchema = z.object({ lessonIds: z.array(IdSchema), topicIds: z.array(IdSchema) });
export const ReviewDashboardSchema = z.object({
  items: z.array(z.object({
    id: IdSchema, revision: VersionSchema, published: z.boolean(),
    titles: z.object({ en: z.string().optional(), fr: z.string().optional() }),
    discipline: z.object({ id: IdSchema, order: z.number(), names: z.object({ en: z.string().optional(), fr: z.string().optional() }) }),
    completed: z.boolean(), checks: z.number(), ready: z.boolean(), failedPublication: z.boolean(),
    comments: z.array(LessonCommentSchema),
  })),
  nextCursor: IdSchema.nullable(),
});
export const CommentFeedbackSchema = z.object({
  revision: VersionSchema,
  items: z.array(LessonCommentSchema),
});
export const LessonCommentPageSchema = z.object({
  items: z.array(LessonCommentSchema),
  nextCursor: z.string().nullable(),
});
export type LessonComment = z.infer<typeof LessonCommentSchema>;
export type LessonCommentPage = z.infer<typeof LessonCommentPageSchema>;
export interface Attempt {
  id: string;
  quizId: string;
  quizVersion: number;
  contentVersion: number;
  language: Language;
  score: number;
  createdAt: string;
}
export function contentUrl(
  base: string,
  kind: "lessons" | "quizzes",
  id: string,
  language: Language,
  version: number,
) {
  IdSchema.parse(id);
  LanguageSchema.parse(language);
  VersionSchema.parse(version);
  return `${base.replace(/\/$/, "")}/${kind}/${id}/${language}/v${version}.json`;
}
