import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Award, BookOpen, Clock, RefreshCw, Target, TriangleAlert } from 'lucide-react';
import { useDashboard } from '../hooks';
import { formatProgressDate } from '../lib/progress';
import {
  AiTutorCard,
  ContinueLearning,
  DashboardHero,
  DashboardSection,
  LearningGoals,
  RecentActivity,
  RecommendedTopics,
  StatsCard,
  SystemsGrid,
} from '../components/dashboard';

export const DashboardPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const {
    systems,
    stats,
    continueLearning,
    recentActivity,
    recommended,
    recentQuizAttempts,
    bestQuizScores,
    isLoading,
    isError,
    refetch,
  } = useDashboard();

  const nextTopic = continueLearning[0] ?? recommended[0];

  return (
    <div className="space-y-6 sm:space-y-8">
      {isError ? (
        <div
          role="alert"
          className="dash-fade flex flex-wrap items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3"
        >
          <TriangleAlert size={18} className="shrink-0 text-amber-300" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-100">
              {t('studentDash.errors.load')}
            </p>
            <p className="text-xs text-amber-100/75">{t('studentDash.errors.loadHint')}</p>
          </div>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-300/10"
          >
            <RefreshCw size={13} />
            {t('studentDash.errors.retry')}
          </button>
        </div>
      ) : null}

      <DashboardHero
        continueHref={nextTopic ? `/anatomy/topics/${nextTopic.slug}` : '/anatomy/systems'}
        onViewProgress={() => navigate('/anatomy/progress')}
        sessionsThisWeek={stats.sessionsThisWeek}
        overallPercentage={stats.overallPercentage}
      />

      {/* Learning statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          icon={BookOpen}
          label={t('studentDash.stats.completed')}
          value={
            isLoading
              ? '—'
              : t('studentDash.stats.completedValue', {
                  done: stats.completedTopics,
                  total: stats.totalTopics,
                })
          }
          hint={t('studentDash.stats.completedHint')}
          accent="cyan"
          progress={stats.overallPercentage}
          delay={40}
        />
        <StatsCard
          icon={Clock}
          label="Topics started"
          value={
            isLoading ? '—' : t('studentDash.stats.startedValue', { started: stats.startedTopics })
          }
          hint={`${stats.inProgressTopics} in progress`}
          accent="blue"
          delay={90}
        />
        <StatsCard
          icon={Target}
          label="Quiz average"
          value={isLoading ? '—' : `${stats.averageQuizPercentage}%`}
          hint={`${stats.quizzesTaken} quizzes attempted`}
          accent="amber"
          progress={stats.averageQuizPercentage}
          delay={140}
        />
        <StatsCard
          icon={Award}
          label={t('studentDash.stats.achievements')}
          value={
            isLoading
              ? '—'
              : t('studentDash.stats.achievementsValue', {
                  done: stats.achievementsUnlocked,
                  total: stats.achievements.length,
                })
          }
          hint={t('studentDash.stats.achievementsHint')}
          accent="violet"
          progress={
            stats.achievements.length > 0
              ? (stats.achievementsUnlocked / stats.achievements.length) * 100
              : 0
          }
          delay={190}
        />
      </div>

      {/* Continue learning */}
      <DashboardSection
        title={t('studentDash.sections.continue')}
        hint={t('studentDash.sections.continueHint')}
        delay={240}
      >
        <ContinueLearning topics={continueLearning} isLoading={isLoading} />
      </DashboardSection>

      {/* Anatomy systems */}
      <DashboardSection
        title={t('studentDash.sections.systems')}
        hint={t('studentDash.sections.systemsHint')}
        delay={280}
        action={
          <button
            type="button"
            onClick={() => navigate('/anatomy/systems')}
            className="text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
          >
            {t('dashboard.viewAll')}
          </button>
        }
      >
        <SystemsGrid systems={systems} isLoading={isLoading} />
      </DashboardSection>

      {/* Recommended + AI tutor */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardSection
            title={t('studentDash.sections.recommended')}
            hint={t('studentDash.sections.recommendedHint')}
            delay={320}
          >
            <RecommendedTopics topics={recommended} isLoading={isLoading} />
          </DashboardSection>
        </div>
        <div className="dash-rise" style={{ '--dash-delay': '360ms' } as CSSProperties}>
          <AiTutorCard />
        </div>
      </div>

      {/* Recent activity + goals */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardSection
            title={t('studentDash.sections.activity')}
            hint={t('studentDash.sections.activityHint')}
            delay={400}
          >
            <RecentActivity items={recentActivity} isLoading={isLoading} />
          </DashboardSection>
        </div>
        <DashboardSection title={t('studentDash.goals.title')} delay={440}>
          <LearningGoals stats={stats} isLoading={isLoading} />
        </DashboardSection>
      </div>

      {/* Quiz results: only attempts the student actually submitted. */}
      <div className="grid gap-6 xl:grid-cols-2">
        <DashboardSection
          title={t('studentDash.sections.quizResults', { defaultValue: 'Recent quiz results' })}
          hint="Server-graded attempts only."
          delay={480}
        >
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035]">
            {isLoading ? (
              <p className="px-4 py-6 text-sm text-slate-400">Loading…</p>
            ) : recentQuizAttempts.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">
                No quiz attempt yet. Open a lesson and answer its knowledge check.
              </p>
            ) : (
              recentQuizAttempts.slice(0, 5).map((entry) => (
                <div
                  key={entry.id ?? `${entry.topicId}-${entry.createdAt}`}
                  className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-100">{entry.topicTitle}</p>
                    <p className="text-xs text-slate-500">
                      {entry.attemptNumber ? `Attempt ${entry.attemptNumber} · ` : ''}
                      {entry.score}/{entry.maxScore} · {formatProgressDate(entry.createdAt)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-cyan-200">{entry.percentage}%</span>
                </div>
              ))
            )}
          </div>
        </DashboardSection>

        <DashboardSection
          title={t('studentDash.sections.bestScores', { defaultValue: 'Best quiz scores' })}
          hint="Your highest percentage per quiz."
          delay={500}
        >
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035]">
            {isLoading ? (
              <p className="px-4 py-6 text-sm text-slate-400">Loading…</p>
            ) : bestQuizScores.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">No best score yet.</p>
            ) : (
              bestQuizScores.slice(0, 5).map((entry) => (
                <div
                  key={`${entry.topicId}-${entry.quizBlockId}`}
                  className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-100">{entry.topicTitle}</p>
                    <p className="text-xs text-slate-500">
                      {entry.score}/{entry.maxScore} · {formatProgressDate(entry.achievedAt)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-cyan-200">{entry.percentage}%</span>
                </div>
              ))
            )}
          </div>
        </DashboardSection>
      </div>
    </div>
  );
};
