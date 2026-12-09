import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button, Input } from '../common';
import { Field, Select, Textarea } from './Controls';
import {
  LESSON_BLOCK_TYPES,
  LESSON_LOCALES,
  addLessonBlock,
  blockTypeLabel,
  createLessonBlock,
  lessonBlockCount,
  moveLessonBlock,
  removeLessonBlock,
  updateLessonBlock,
  validateLessonDocument,
  type LessonIssue,
} from '../../lib/lessonContent';
import type {
  LessonBlock,
  LessonBlockType,
  LessonDocument,
  LessonQuizBlock,
  LessonQuizQuestion,
  LessonLocale,
} from '../../types';

export interface LessonStructureOption {
  id: string;
  name: string;
}

export interface LessonVideoOption {
  id: string;
  title: string;
  durationSeconds: number;
}

interface LessonEditorProps {
  lessons: Record<string, LessonDocument>;
  onChange: (lessons: Record<string, LessonDocument>) => void;
  structures: LessonStructureOption[];
  videos: LessonVideoOption[];
  /** Stored translation review state, shown so an edit is not mistaken for review. */
  reviewState?: Record<string, string>;
}

const emptyDoc = (): LessonDocument => ({ version: 1, blocks: [] });

const IssueList = ({ issues }: { issues: string[] }) =>
  issues.length === 0 ? null : (
    <ul className="space-y-1 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-100">
      {issues.map((issue, index) => (
        <li key={`${issue}-${index}`}>{issue}</li>
      ))}
    </ul>
  );

const StringListEditor = ({
  values,
  placeholder,
  onChange,
  addLabel,
}: {
  values: string[];
  placeholder: string;
  onChange: (values: string[]) => void;
  addLabel: string;
}) => (
  <div className="space-y-2">
    {values.map((value, index) => (
      <div key={index} className="flex items-start gap-2">
        <Input
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            const next = [...values];
            next[index] = event.target.value;
            onChange(next);
          }}
        />
        <button
          type="button"
          aria-label="Remove item"
          onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
          className="mt-1.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-300"
        >
          <X size={15} />
        </button>
      </div>
    ))}
    <Button variant="ghost" size="sm" onClick={() => onChange([...values, ''])}>
      <Plus size={14} /> {addLabel}
    </Button>
  </div>
);

const QuizQuestionEditor = ({
  question,
  onChange,
  onRemove,
}: {
  question: LessonQuizQuestion;
  onChange: (next: LessonQuizQuestion) => void;
  onRemove: () => void;
}) => {
  const multiple = question.type === 'MULTIPLE';
  const answers = question.correctOptionIds ?? [];

  const toggleAnswer = (optionId: string) => {
    const next = multiple
      ? answers.includes(optionId)
        ? answers.filter((id) => id !== optionId)
        : [...answers, optionId]
      : [optionId];
    onChange({ ...question, correctOptionIds: next });
  };

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#081428] p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Question</p>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove question"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-300"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="space-y-3">
        <Field label="Question" htmlFor={`${question.id}-prompt`}>
          <Textarea
            id={`${question.id}-prompt`}
            rows={2}
            value={question.prompt}
            onChange={(event) => onChange({ ...question, prompt: event.target.value })}
            maxLength={1000}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Answer type" htmlFor={`${question.id}-type`}>
            <Select
              id={`${question.id}-type`}
              value={question.type}
              onChange={(event) => {
                const type = event.target.value as LessonQuizQuestion['type'];
                onChange({
                  ...question,
                  type,
                  correctOptionIds: type === 'SINGLE' ? answers.slice(0, 1) : answers,
                });
              }}
            >
              <option value="SINGLE">Single answer</option>
              <option value="MULTIPLE">Multiple answers</option>
            </Select>
          </Field>
          <Field label="Difficulty (optional)" htmlFor={`${question.id}-difficulty`}>
            <Select
              id={`${question.id}-difficulty`}
              value={question.difficulty ?? ''}
              onChange={(event) =>
                onChange({
                  ...question,
                  difficulty:
                    (event.target.value as LessonQuizQuestion['difficulty']) || undefined,
                })
              }
            >
              <option value="">Not set</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </Select>
          </Field>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Options — mark the correct {multiple ? 'answers' : 'answer'}
          </p>
          <div className="space-y-2">
            {question.options.map((option) => {
              const isCorrect = answers.includes(option.id);
              return (
                <div key={option.id} className="flex items-center gap-2">
                  <input
                    type={multiple ? 'checkbox' : 'radio'}
                    name={`correct-${question.id}`}
                    checked={isCorrect}
                    onChange={() => toggleAnswer(option.id)}
                    aria-label={`Mark option as correct: ${option.text || 'empty option'}`}
                    className="h-4 w-4 shrink-0 accent-cyan-400"
                  />
                  <Input
                    value={option.text}
                    placeholder="Option text"
                    onChange={(event) =>
                      onChange({
                        ...question,
                        options: question.options.map((candidate) =>
                          candidate.id === option.id
                            ? { ...candidate, text: event.target.value }
                            : candidate
                        ),
                      })
                    }
                    maxLength={300}
                  />
                  <button
                    type="button"
                    aria-label="Remove option"
                    disabled={question.options.length <= 2}
                    onClick={() => {
                      onChange({
                        ...question,
                        options: question.options.filter(
                          (candidate) => candidate.id !== option.id
                        ),
                        correctOptionIds: answers.filter((id) => id !== option.id),
                      });
                    }}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-30"
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            disabled={question.options.length >= 10}
            onClick={() =>
              onChange({
                ...question,
                options: [
                  ...question.options,
                  { id: `opt-${Date.now().toString(36)}${question.options.length}`, text: '' },
                ],
              })
            }
          >
            <Plus size={14} /> Add option
          </Button>
        </div>

        <Field
          label="Explanation (shown after grading)"
          htmlFor={`${question.id}-explanation`}
          hint="Do not invent medical facts — explain only what the lesson states."
        >
          <Textarea
            id={`${question.id}-explanation`}
            rows={2}
            value={question.explanation ?? ''}
            onChange={(event) => onChange({ ...question, explanation: event.target.value })}
            maxLength={2000}
          />
        </Field>
      </div>
    </div>
  );
};

const QuizEditor = ({
  block,
  onChange,
}: {
  block: LessonQuizBlock;
  onChange: (next: LessonQuizBlock) => void;
}) => {
  const updateQuestion = (index: number, next: LessonQuizQuestion) =>
    onChange({
      ...block,
      questions: block.questions.map((question, questionIndex) =>
        questionIndex === index ? next : question
      ),
    });

  return (
    <div className="space-y-3">
      <Field label="Quiz title (optional)" htmlFor={`${block.id}-title`}>
        <Input
          id={`${block.id}-title`}
          value={block.title ?? ''}
          onChange={(event) => onChange({ ...block, title: event.target.value })}
          maxLength={200}
        />
      </Field>

      {block.questions.map((question, index) => (
        <QuizQuestionEditor
          key={question.id}
          question={question}
          onChange={(next) => updateQuestion(index, next)}
          onRemove={() =>
            onChange({
              ...block,
              questions: block.questions.filter((_, questionIndex) => questionIndex !== index),
            })
          }
        />
      ))}

      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          onChange({
            ...block,
            questions: [
              ...block.questions,
              {
                id: `q-${Date.now().toString(36)}${block.questions.length}`,
                prompt: '',
                type: 'SINGLE',
                options: [
                  { id: `opt-a${Date.now().toString(36)}`, text: '' },
                  { id: `opt-b${Date.now().toString(36)}`, text: '' },
                ],
                correctOptionIds: [],
                explanation: '',
              },
            ],
          })
        }
      >
        <Plus size={14} /> Add question
      </Button>
    </div>
  );
};

const BlockBody = ({
  block,
  onChange,
  structures,
  videos,
}: {
  block: LessonBlock;
  onChange: (next: LessonBlock) => void;
  structures: LessonStructureOption[];
  videos: LessonVideoOption[];
}) => {
  switch (block.type) {
    case 'paragraph':
      return (
        <div className="space-y-3">
          <Field label="Section" htmlFor={`${block.id}-style`}>
            <Select
              id={`${block.id}-style`}
              value={block.style}
              onChange={(event) =>
                onChange({ ...block, style: event.target.value as typeof block.style })
              }
            >
              <option value="INTRO">Introduction</option>
              <option value="BODY">Explanation</option>
              <option value="CLINICAL">Clinical relevance</option>
              <option value="SUMMARY">Summary and key takeaways</option>
            </Select>
          </Field>
          <Field label="Text" htmlFor={`${block.id}-text`}>
            <Textarea
              id={`${block.id}-text`}
              rows={5}
              value={block.text}
              onChange={(event) => onChange({ ...block, text: event.target.value })}
              maxLength={20_000}
            />
          </Field>
        </div>
      );

    case 'objectives':
      return (
        <Field label="Objectives" htmlFor={`${block.id}-items`}>
          <StringListEditor
            values={block.items}
            placeholder="Describe one learning objective"
            addLabel="Add objective"
            onChange={(items) => onChange({ ...block, items })}
          />
        </Field>
      );

    case 'terminology':
      return (
        <div className="space-y-3">
          {block.entries.map((entry, index) => (
            <div key={index} className="grid gap-2 rounded-lg border border-white/[0.06] p-3">
              <Input
                value={entry.term}
                placeholder="Term"
                onChange={(event) => {
                  const entries = [...block.entries];
                  entries[index] = { ...entry, term: event.target.value };
                  onChange({ ...block, entries });
                }}
              />
              <Textarea
                rows={2}
                value={entry.definition}
                placeholder="Definition"
                onChange={(event) => {
                  const entries = [...block.entries];
                  entries[index] = { ...entry, definition: event.target.value };
                  onChange({ ...block, entries });
                }}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...block,
                    entries: block.entries.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
                className="justify-self-start text-xs text-slate-400 hover:text-red-300"
              >
                Remove term
              </button>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onChange({ ...block, entries: [...block.entries, { term: '', definition: '' }] })
            }
          >
            <Plus size={14} /> Add term
          </Button>
        </div>
      );

    case 'image':
      return (
        <div className="space-y-3">
          <Field
            label="Image URL"
            htmlFor={`${block.id}-url`}
            hint="Reference an existing asset; nothing is downloaded or re-hosted."
          >
            <Input
              id={`${block.id}-url`}
              value={block.url}
              onChange={(event) => onChange({ ...block, url: event.target.value })}
              placeholder="https://…"
            />
          </Field>
          <Field label="Alt text" htmlFor={`${block.id}-alt`} hint="Required for accessibility.">
            <Input
              id={`${block.id}-alt`}
              value={block.alt}
              onChange={(event) => onChange({ ...block, alt: event.target.value })}
              maxLength={300}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Caption (optional)" htmlFor={`${block.id}-caption`}>
              <Input
                id={`${block.id}-caption`}
                value={block.caption ?? ''}
                onChange={(event) => onChange({ ...block, caption: event.target.value })}
              />
            </Field>
            <Field label="Attribution (optional)" htmlFor={`${block.id}-attribution`}>
              <Input
                id={`${block.id}-attribution`}
                value={block.attribution ?? ''}
                onChange={(event) => onChange({ ...block, attribution: event.target.value })}
              />
            </Field>
          </div>
          <Field label="License (optional)" htmlFor={`${block.id}-license`}>
            <Input
              id={`${block.id}-license`}
              value={block.license ?? ''}
              onChange={(event) => onChange({ ...block, license: event.target.value })}
            />
          </Field>
        </div>
      );

    case 'structure3d':
      return (
        <div className="space-y-3">
          <Field
            label="Anatomical structure"
            htmlFor={`${block.id}-structure`}
            hint="Only structures that already exist in the database can be attached."
          >
            <Select
              id={`${block.id}-structure`}
              value={block.structureId}
              onChange={(event) => onChange({ ...block, structureId: event.target.value })}
            >
              <option value="">Select a structure</option>
              {structures.map((structure) => (
                <option key={structure.id} value={structure.id}>
                  {structure.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Label (optional)" htmlFor={`${block.id}-label`}>
            <Input
              id={`${block.id}-label`}
              value={block.label ?? ''}
              onChange={(event) => onChange({ ...block, label: event.target.value })}
            />
          </Field>
          <Field label="Note (optional)" htmlFor={`${block.id}-note`}>
            <Textarea
              id={`${block.id}-note`}
              rows={2}
              value={block.note ?? ''}
              onChange={(event) => onChange({ ...block, note: event.target.value })}
            />
          </Field>
        </div>
      );

    case 'video':
      return (
        <div className="space-y-3">
          <Field
            label="Video lesson"
            htmlFor={`${block.id}-video`}
            hint="Only published video lessons can be attached for students."
          >
            <Select
              id={`${block.id}-video`}
              value={block.videoLessonId}
              onChange={(event) => onChange({ ...block, videoLessonId: event.target.value })}
            >
              <option value="">Select a video lesson</option>
              {videos.map((video) => (
                <option key={video.id} value={video.id}>
                  {video.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note (optional)" htmlFor={`${block.id}-video-note`}>
            <Textarea
              id={`${block.id}-video-note`}
              rows={2}
              value={block.note ?? ''}
              onChange={(event) => onChange({ ...block, note: event.target.value })}
            />
          </Field>
        </div>
      );

    case 'quiz':
      return (
        <QuizEditor
          block={block}
          onChange={(next) => onChange(next)}
        />
      );

    default:
      return null;
  }
};

const issuesForBlock = (issues: LessonIssue[], index: number): string[] =>
  issues
    .filter((issue) => issue.field.startsWith(`blocks.${index}.`))
    .map((issue) => issue.message);

export const LessonEditor = ({
  lessons,
  onChange,
  structures,
  videos,
  reviewState = {},
}: LessonEditorProps) => {
  const [activeLocale, setActiveLocale] = useState<LessonLocale>('en');
  const activeDoc = lessons[activeLocale] ?? emptyDoc();
  const issues = useMemo(() => validateLessonDocument(activeDoc), [activeDoc]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const setActiveDoc = (doc: LessonDocument) =>
    onChange({ ...lessons, [activeLocale]: doc });

  const addBlock = (type: LessonBlockType) => {
    const block = createLessonBlock(type);
    setActiveDoc(addLessonBlock(activeDoc, block));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lesson language">
        {LESSON_LOCALES.map(({ code, englishName, nativeName, rtl }) => {
          const count = lessonBlockCount(lessons[code]);
          const active = code === activeLocale;
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveLocale(code)}
              dir={rtl ? 'rtl' : 'ltr'}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100'
                  : 'border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {englishName}
              <span className="ml-1.5 text-[10px] text-slate-500">
                ({nativeName}) {count > 0 ? `${count} blocks` : 'empty'}
              </span>
            </button>
          );
        })}
      </div>

      {activeLocale === 'en' ? (
        <p className="rounded-lg border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-2 text-xs text-cyan-100">
          English is the canonical lesson. Translations never overwrite it.
        </p>
      ) : (
        <p className="rounded-lg border border-amber-300/25 bg-amber-400/[0.07] px-3 py-2 text-xs text-amber-100">
          Translation draft · review state: {reviewState[activeLocale] ?? 'MISSING'}. Editing these
          blocks resets the locale's review date until a reviewer confirms it.
        </p>
      )}

      {activeDoc.blocks.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-slate-400">
          No blocks in this language yet. Add the first section below.
        </p>
      )}

      <ol className="space-y-3">
        {activeDoc.blocks.map((block, index) => {
          const blockIssues = issuesForBlock(issues, index);
          const isCollapsed = collapsed[block.id] ?? false;
          return (
            <li
              key={block.id}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
              dir={activeLocale === 'ar' ? 'rtl' : 'ltr'}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">
                  <span className="mr-1.5 text-slate-500">{index + 1}.</span>
                  {blockTypeLabel(block.type)}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move block up"
                    disabled={index === 0}
                    onClick={() => setActiveDoc(moveLessonBlock(activeDoc, block.id, -1))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move block down"
                    disabled={index === activeDoc.blocks.length - 1}
                    onClick={() => setActiveDoc(moveLessonBlock(activeDoc, block.id, 1))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={isCollapsed ? 'Expand block' : 'Collapse block'}
                    onClick={() =>
                      setCollapsed((current) => ({
                        ...current,
                        [block.id]: !isCollapsed,
                      }))
                    }
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                  </button>
                  <button
                    type="button"
                    aria-label="Remove block"
                    onClick={() => setActiveDoc(removeLessonBlock(activeDoc, block.id))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {!isCollapsed && (
                <div className="space-y-3">
                  <IssueList issues={blockIssues} />
                  <BlockBody
                    block={block}
                    structures={structures}
                    videos={videos}
                    onChange={(next) => setActiveDoc(updateLessonBlock(activeDoc, block.id, next))}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-end gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
        <div className="min-w-[220px]">
          <Field label="Add a block" htmlFor="lesson-add-block">
            <Select
              id="lesson-add-block"
              value=""
              onChange={(event) => {
                const type = event.target.value as LessonBlockType;
                if (type) addBlock(type);
              }}
            >
              <option value="">Choose a block type…</option>
              {LESSON_BLOCK_TYPES.map((entry) => (
                <option key={entry.type} value={entry.type}>
                  {entry.label} — {entry.hint}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
    </div>
  );
};

export default LessonEditor;
