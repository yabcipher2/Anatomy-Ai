import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { Button } from '../common';
import { useLessonQuiz } from '../../hooks/queries/useLessonQuiz';
import { quizSummaryLabel } from '../../lib/lessonContent';
import type { LessonQuizBlock, QuizResult } from '../../types';

interface QuizCardProps {
  block: LessonQuizBlock;
  /** Published topic slug used to grade the attempt. */
  topicSlug: string;
  /** Preview mode: renders the questions without submitting answers. */
  readOnly?: boolean;
}

/**
 * Interactive knowledge check.
 *
 * Answers are selected locally, then graded by the API. Results (including the
 * explanation and the correct options) only exist after submission, so the
 * answer key is never visible in the page payload.
 */
export const QuizCard = ({ block, topicSlug, readOnly = false }: QuizCardProps) => {
  const grade = useLessonQuiz(topicSlug);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The renderer keys each block by id, so a different block remounts this
  // component with a fresh attempt.

  const resultByQuestion = useMemo(
    () => new Map((result?.results ?? []).map((entry) => [entry.questionId, entry])),
    [result]
  );

  const toggleOption = (questionId: string, optionId: string, multiple: boolean) => {
    if (readOnly) return;
    setAnswers((current) => {
      const selected = current[questionId] ?? [];
      if (!multiple) return { ...current, [questionId]: [optionId] };
      return {
        ...current,
        [questionId]: selected.includes(optionId)
          ? selected.filter((id) => id !== optionId)
          : [...selected, optionId],
      };
    });
    setResult(null);
    setError(null);
  };

  const submit = async () => {
    setError(null);
    try {
      const graded = await grade.mutateAsync({ blockId: block.id, answers });
      setResult(graded);
    } catch {
      setError('The quiz could not be checked. Try again.');
    }
  };

  const answeredCount = Object.values(answers).filter((selected) => selected.length > 0).length;

  return (
    <div className="space-y-5">
      {block.title && (
        <h3 className="text-base font-semibold text-white">{block.title}</h3>
      )}

      <ol className="space-y-5">
        {block.questions.map((question, questionIndex) => {
          const multiple = question.type === 'MULTIPLE';
          const selected = answers[question.id] ?? [];
          const graded = resultByQuestion.get(question.id);

          return (
            <li key={question.id}>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-100">
                  <span className="mr-1.5 text-cyan-300">{questionIndex + 1}.</span>
                  {question.prompt}
                  {question.difficulty && (
                    <span className="ml-2 rounded border border-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {question.difficulty}
                    </span>
                  )}
                </legend>
                <p className="mb-2 text-[11px] text-slate-500">
                  {multiple ? 'Select every correct answer.' : 'Select one answer.'}
                </p>

                <div className="space-y-2">
                  {question.options.map((option) => {
                    const isSelected = selected.includes(option.id);
                    const isCorrectOption = graded?.correctOptionIds.includes(option.id) ?? false;
                    const isWrongChoice = Boolean(graded) && isSelected && !isCorrectOption;

                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                          graded && isCorrectOption
                            ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-50'
                            : isWrongChoice
                              ? 'border-red-400/40 bg-red-500/10 text-red-50'
                              : isSelected
                                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-50'
                                : 'border-white/10 bg-white/[0.02] text-slate-200 hover:border-white/25'
                        } ${readOnly ? 'cursor-default' : ''}`}
                      >
                        <input
                          type={multiple ? 'checkbox' : 'radio'}
                          name={`${block.id}-${question.id}`}
                          checked={isSelected}
                          disabled={readOnly}
                          onChange={() => toggleOption(question.id, option.id, multiple)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                        />
                        <span>{option.text}</span>
                      </label>
                    );
                  })}
                </div>

                {graded && (
                  <div
                    className={`mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${
                      graded.correct
                        ? 'bg-emerald-400/10 text-emerald-100'
                        : 'bg-red-500/10 text-red-100'
                    }`}
                  >
                    {graded.correct ? (
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    ) : (
                      <XCircle size={15} className="mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="font-medium">
                        {graded.correct ? 'Correct' : 'Not quite — the correct answer is highlighted.'}
                      </p>
                      {graded.explanation && (
                        <p className="mt-1 text-slate-200">{graded.explanation}</p>
                      )}
                    </div>
                  </div>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>

      {error && <p className="text-sm text-red-300">{error}</p>}

      {readOnly ? (
        <p className="text-xs text-slate-500">
          Preview mode: answers are graded on the published lesson.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={submit}
            isLoading={grade.isPending}
            disabled={answeredCount === 0}
          >
            Check answers
          </Button>
          {result && (
            <>
              <span className="text-sm text-slate-300">{quizSummaryLabel(result)}</span>
              {result.attempt && (
                <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-medium text-cyan-100">
                  Attempt {result.attempt.attemptNumber} saved · {result.attempt.percentage}%
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                <RotateCcw size={13} /> Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizCard;
