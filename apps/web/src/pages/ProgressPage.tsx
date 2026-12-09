import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useProgressOverview } from '../hooks';
import { Card, CardBody, CardSkeleton, Button } from '../components/common';
import { DashboardSection, StatsCard } from '../components/dashboard';
import {
  formatProgressDate,
  orderSystemsByActivity,
  sectionsLabel,
} from '../lib/progress';
import type { ProgressTopicEntry } from '../types';

const EmptyState = ({ text }: { text: string }) => (
  <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
    {text}
  </div>
);

const TopicRow = ({ topic, showResume = true }: { topic: ProgressTopicEntry; showResume?: boolean }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 last:border-0">
    <div className="min-w-0">
      <Link
        to={`/anatomy/topics/${topic.topicSlug}`}
        className="block truncate text-sm font-medium text-slate-100 hover:text-cyan-200"
      >
        {topic.topicTitle}
      </Link>
      <p className="mt-0.5 text-xs text-slate-500">
        {topic.systemName ?? '—'} · {sectionsLabel(topic.lesson.completedBlocks, topic.lesson.totalBlocks)}
        {topic.lastAccessedAt && ` · last opened ${formatProgressDate(topic.lastAccessedAt)}`}
      </p>
    </div>
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-cyan-200">{topic.progressPercentage}%</span>
      {showResume && topic.completionStatus !== 'COMPLETED' && (
        <Link to={`/anatomy/topics/${topic.topicSlug}`}>
          <Button variant="secondary" size="sm">
            <Play size={13} /> Resume
          </Button>
        </Link>
      )}
      {topic.completionStatus === 'COMPLETED' && (
        <span className="inline-flex items-center gap-1 text-xs text-emerald-200">
          <CheckCircle2 size={13} /> Completed
        </span>
      )}
    </div>
  </div>
);

/**
 * My Learning.
 *
 * Every number comes from `GET /progress/overview`: real section progress,
 * completion state, quiz attempts and system totals. There is no placeholder
 * activity, and a student with no progress sees honest empty states.
 */
export const ProgressPage = () => {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError } = useProgressOverview(i18n.language);

  const stats = data?.stats;
  const systems = orderSystemsByActivity(data?.systems ?? []);
  const continueLearning = data?.continueLearning ?? [];
  const completed = (data?.recentActivity ?? []).filter(
    (topic) => topic.completionStatus === 'COMPLETED'
  );
  const recentAttempts = data?.recentQuizAttempts ?? [];
  const bestScores = data?.bestQuizScores ?? [];

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="dash-rise relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-cyan-400/12 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
            <GraduationCap size={13} aria-hidden="true" />
            {t('nav.myLearning', { defaultValue: 'My Learning' })}
          </span>

          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            {t('nav.progress', { defaultValue: 'Your Progress' })}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            {t('progress.subtitle', {
              defaultValue: 'Track your learning journey and quiz results.',
            })}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <TrendingUp size={14} aria-hidden="true" />
            <span>
              {t('progress.trackingTip', {
                defaultValue: 'Progress is saved from the lesson sections you complete.',
              })}
            </span>
          </div>
        </div>
      </header>

      {isError && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {t('progress.loadError', { defaultValue: 'Your progress could not be loaded.' })}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            icon={TrendingUp}
            accent="cyan"
            label={t('progress.overallProgress', { defaultValue: 'Overall Progress' })}
            value={`${stats.overallPercentage}%`}
            hint={`${stats.completedTopics} of ${stats.totalTopics} published topics`}
            progress={stats.overallPercentage}
            delay={0}
          />
          <StatsCard
            icon={BookOpen}
            accent="blue"
            label={t('progress.topicsCompleted', { defaultValue: 'Topics Completed' })}
            value={`${stats.completedTopics}/${stats.totalTopics}`}
            hint={t('progress.ofTotal', { defaultValue: 'of total' })}
            delay={60}
          />
          <StatsCard
            icon={Zap}
            accent="violet"
            label={t('progress.inProgress', { defaultValue: 'In Progress' })}
            value={String(stats.inProgressTopics)}
            hint={`${stats.startedTopics} topics started`}
            delay={120}
          />
          <StatsCard
            icon={CheckCircle2}
            accent="amber"
            label={t('progress.quizAverage', { defaultValue: 'Quiz Average' })}
            value={`${stats.averageQuizPercentage}%`}
            hint={`${stats.quizzesTaken} quizzes attempted`}
            progress={stats.averageQuizPercentage}
            delay={180}
          />
        </div>
      ) : null}

      {!isLoading && data && (
        <>
          <DashboardSection
            title={t('progress.bySystem', { defaultValue: 'Progress by System' })}
            hint="Only published topics count. Bars use your completed topics."
            delay={220}
          >
            {systems.length === 0 ? (
              <EmptyState text="No published systems are available yet." />
            ) : (
              <Card>
                <CardBody className="space-y-4">
                  {systems.map((system) => (
                    <div key={system.id}>
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-200">{system.name}</span>
                        <span className="text-slate-500">
                          {system.topicsCompleted}/{system.topicsTotal} completed ·{' '}
                          {system.topicsStarted} started
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/[0.08]">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                          style={{ width: `${system.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardBody>
              </Card>
            )}
          </DashboardSection>

          <DashboardSection
            title={t('progress.continue', { defaultValue: 'Continue Learning' })}
            hint="Lessons you already started."
            delay={260}
          >
            {continueLearning.length === 0 ? (
              <EmptyState text="No lesson is in progress. Start one from the anatomy library." />
            ) : (
              <Card>
                <CardBody className="p-0">
                  {continueLearning.map((topic) => (
                    <TopicRow key={topic.topicId} topic={topic} />
                  ))}
                </CardBody>
              </Card>
            )}
          </DashboardSection>

          <div className="grid gap-6 xl:grid-cols-2">
            <DashboardSection
              title={t('progress.completedTopics', { defaultValue: 'Completed topics' })}
              delay={300}
            >
              {completed.length === 0 ? (
                <EmptyState text="No topic is completed yet." />
              ) : (
                <Card>
                  <CardBody className="p-0">
                    {completed.map((topic) => (
                      <TopicRow key={topic.topicId} topic={topic} showResume={false} />
                    ))}
                  </CardBody>
                </Card>
              )}
            </DashboardSection>

            <DashboardSection
              title={t('progress.quizPerformance', { defaultValue: 'Quiz performance' })}
              hint="Every attempt is graded on the server."
              delay={340}
            >
              {recentAttempts.length === 0 ? (
                <EmptyState text="No quiz attempt yet. Answer a knowledge check to see results." />
              ) : (
                <Card>
                  <CardBody className="p-0">
                    {recentAttempts.map((entry) => (
                      <div
                        key={entry.id ?? `${entry.topicId}-${entry.quizBlockId}-${entry.createdAt}`}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 last:border-0"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/anatomy/topics/${entry.topicSlug}`}
                            className="block truncate text-sm font-medium text-slate-100 hover:text-cyan-200"
                          >
                            {entry.topicTitle}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {entry.attemptNumber ? `Attempt ${entry.attemptNumber} · ` : ''}
                            {entry.score}/{entry.maxScore} · {formatProgressDate(entry.createdAt)}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-cyan-200">
                          {entry.percentage}%
                        </span>
                      </div>
                    ))}
                  </CardBody>
                </Card>
              )}
            </DashboardSection>
          </div>

          <DashboardSection
            title={t('progress.bestScores', { defaultValue: 'Best quiz scores' })}
            hint="Your highest percentage for each quiz."
            delay={380}
          >
            {bestScores.length === 0 ? (
              <EmptyState text="No best score yet." />
            ) : (
              <Card>
                <CardBody className="grid gap-3 sm:grid-cols-2">
                  {bestScores.map((entry) => (
                    <div
                      key={`${entry.topicId}-${entry.quizBlockId}`}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                    >
                      <Link
                        to={`/anatomy/topics/${entry.topicSlug}`}
                        className="block truncate text-sm font-medium text-slate-100 hover:text-cyan-200"
                      >
                        {entry.topicTitle}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {entry.score}/{entry.maxScore} · {formatProgressDate(entry.achievedAt)}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-cyan-200">
                        {entry.percentage}%
                      </p>
                    </div>
                  ))}
                </CardBody>
              </Card>
            )}
          </DashboardSection>

          <DashboardSection
            title={t('progress.history', { defaultValue: 'Learning history' })}
            hint="Most recent activity first."
            delay={420}
          >
            {(data.recentActivity ?? []).length === 0 ? (
              <EmptyState text="No learning activity yet." />
            ) : (
              <Card>
                <CardBody className="p-0">
                  {(data.recentActivity ?? []).map((topic) => (
                    <div
                      key={topic.topicId}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/anatomy/topics/${topic.topicSlug}`}
                          className="block truncate text-sm font-medium text-slate-100 hover:text-cyan-200"
                        >
                          {topic.topicTitle}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock size={12} /> {formatProgressDate(topic.lastAccessedAt)} ·{' '}
                          {topic.completionStatus === 'COMPLETED' ? 'Completed' : 'In progress'}
                        </p>
                      </div>
                      <Link
                        to={`/anatomy/topics/${topic.topicSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                      >
                        Open <ArrowRight size={12} />
                      </Link>
                    </div>
                  ))}
                </CardBody>
              </Card>
            )}
          </DashboardSection>
        </>
      )}
    </div>
  );
};
