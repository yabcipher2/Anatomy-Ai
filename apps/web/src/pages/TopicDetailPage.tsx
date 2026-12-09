import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  Volume2,
  Box,
  Play,
  Lightbulb,
} from 'lucide-react';
import {
  useCompleteTopic,
  useStartTopic,
  useTopic,
  useTopicProgress,
  useUpdateTopicProgress,
} from '../hooks';
import { Card, CardBody, CardSkeleton, Button } from '../components/common';
import { VideoPlayer } from '../components/VideoPlayer';
import { TopicHeader, ContentSection } from '../components/topics';
import { LessonView } from '../components/lesson';
import { getSystemColor } from '../lib/theme';

export const TopicDetailPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const { data: topic, isLoading } = useTopic(slug || '', i18n.language);
  const { data: progress } = useTopicProgress(slug || '', i18n.language);
  const startTopic = useStartTopic();
  const updateProgress = useUpdateTopicProgress();
  const completeTopic = useCompleteTopic();
  const startedFor = useRef<string | null>(null);

  // Opening a published lesson starts (or resumes) the real progress record.
  // The ref keeps the mutation from firing again on every refetch.
  useEffect(() => {
    if (!slug || !topic?.lesson || !progress) return;
    if (progress.completionStatus !== 'NOT_STARTED') return;
    if (startedFor.current === slug) return;
    startedFor.current = slug;
    startTopic.mutate({ topicId: slug, language: i18n.language });
  }, [slug, topic?.lesson, progress, startTopic, i18n.language]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="space-y-8">
        <Card>
          <CardBody className="text-center py-12">
            <p className="mb-4 text-sm text-slate-400">
              {t('common.notFound', { defaultValue: 'Topic not found' })}
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/anatomy/topics')}
            >
              {t('topics.backToTopics', { defaultValue: 'Back to Topics' })}
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  const systemColor = getSystemColor(topic.system?.name);
  const progressPercentage = progress?.progressPercentage || 0;
  const completionStatus = progress?.completionStatus || 'NOT_STARTED';

  return (
    <div className="space-y-8">
      {/* Premium Header */}
      <TopicHeader
        title={topic.title}
        systemName={topic.system?.name}
        difficulty={topic.difficulty}
        estimatedTime={15}
        progress={progressPercentage}
        completionStatus={completionStatus}
        onBack={() => navigate(-1)}
      />

      {/* Localization state: draft translations are labelled, and any field
          served in English is called out rather than passed off as translated. */}
      {topic.localization && i18n.language !== 'en' && (
        <div className="-mt-4 flex flex-wrap items-center gap-2">
          {topic.localization.translation?.status === 'DRAFT' && (
            <span className="inline-flex items-center rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10.5px] font-medium text-amber-100">
              {t('explorer3d.translationDraft')}
            </span>
          )}
          {(topic.localization.fallbackFields ?? []).length > 0 && (
            <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400">
              {t('explorer3d.translationFallback')}
            </span>
          )}
          {topic.titleEn && topic.titleEn !== topic.title && (
            <span className="text-[11px] text-slate-500">{topic.titleEn}</span>
          )}
        </div>
      )}

      {/* Progress Card */}
      <Card className="border-cyan-400/20 bg-cyan-400/[0.06]">
        <CardBody className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="mb-1 text-base font-semibold text-white">
                {t('progress.yourProgress', {
                  defaultValue: 'Your Progress',
                })}
              </h3>
              <p className="text-sm text-slate-400">
                {completionStatus === 'COMPLETED'
                  ? t('progress.completed', { defaultValue: 'Completed' })
                  : completionStatus === 'IN_PROGRESS'
                    ? t('progress.inProgress', {
                        defaultValue: 'In Progress',
                      })
                    : t('progress.notStarted', {
                        defaultValue: 'Not Started',
                      })}
              </p>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-white/[0.1]">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-sm font-medium text-cyan-200">
            {progressPercentage}% {t('progress.complete', { defaultValue: 'Complete' })}
          </p>
        </CardBody>
      </Card>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Video & Description */}
        <div className="lg:col-span-2 space-y-8">
          {/* Video Section */}
          {topic.videoUrl ? (
            <ContentSection
              title={t('topics.videoLesson', { defaultValue: 'Video Lesson' })}
              icon={<Play className="h-5 w-5 text-cyan-300" />}
              defaultExpanded={true}
            >
              <div className="space-y-4">
                <VideoPlayer
                  url={topic.videoUrl}
                  title={topic.title}
                  poster={topic.imageUrl || undefined}
                />
              </div>
            </ContentSection>
          ) : (
            <Card className="bg-white/[0.03]">
              <CardBody className="py-16 text-center">
                <Volume2 className="mx-auto mb-4 text-slate-600" size={48} />
                <p className="mb-2 text-sm text-slate-400">
                  {t('topics.noVideo', {
                    defaultValue: 'No video available for this topic',
                  })}
                </p>
                {topic.imageUrl && (
                  <img
                    src={topic.imageUrl}
                    alt={topic.title}
                    className="mt-4 rounded-lg max-w-full h-auto mx-auto"
                  />
                )}
              </CardBody>
            </Card>
          )}

          {/* Overview Section */}
          {topic.description && (
            <ContentSection
              title={t('topics.overview', { defaultValue: 'Overview' })}
              icon={<BookOpen className="h-5 w-5 text-cyan-300" />}
              defaultExpanded={true}
            >
              <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-slate-300">
                    {typeof topic.description === 'string'
                      ? topic.description
                      : topic.description.en || ''}
                  </p>
                </div>
            </ContentSection>
          )}

          {/* Detailed Content Section */}
          {topic.content && (
            <ContentSection
              title={t('topics.detailedContent', {
                defaultValue: 'Detailed Content',
              })}
              icon={<Box className="h-5 w-5 text-violet-300" />}
              expandable={true}
              defaultExpanded={false}
            >
              <div className="space-y-4 text-sm text-slate-300">
                {typeof topic.content === 'string'
                  ? topic.content
                  : topic.content.en || ''}
              </div>
            </ContentSection>
          )}
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* System Info Card */}
          <Card className="border" style={{ borderColor: `${systemColor.color}40` }}>
            <div
              className="h-1 w-full"
              style={{ backgroundColor: systemColor.color }}
            />
            <CardBody className="space-y-3">
              <h3
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: systemColor.color }}
              >
                {t('topics.system', { defaultValue: 'System' })}
              </h3>
              <p className="text-sm font-semibold text-white">{topic.system?.name}</p>
              {topic.system?.description && (
                <p className="text-xs leading-relaxed text-slate-400">
                  {topic.system.description}
                </p>
              )}
            </CardBody>
          </Card>

          {/* Features Card */}
          <Card>
            <CardBody className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Lightbulb className="h-5 w-5 text-amber-300" />
                {t('topics.features', { defaultValue: 'Features' })}
              </h3>
              <div className="space-y-2">
                {topic.has3DContent && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-slate-300">
                      {t('topics.has3D', { defaultValue: '3D Model' })}
                    </span>
                  </div>
                )}
                {topic.hasAnimation && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-purple-500 rounded-full" />
                    <span className="text-slate-300">
                      {t('topics.hasAnimation', { defaultValue: 'Animation' })}
                    </span>
                  </div>
                )}
                {topic.videoUrl && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-slate-300">
                      {t('topics.hasVideo', { defaultValue: 'Video' })}
                    </span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Study Stats Card */}
          <Card>
            <CardBody className="space-y-4">
              <h3 className="text-sm font-semibold text-white">
                {t('topics.studyStats', { defaultValue: 'Study Stats' })}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">
                    {t('topics.estimatedTime', { defaultValue: 'Est. Time' })}
                  </span>
                  <span className="font-semibold text-white">
                    15-20 min
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">
                    {t('topics.difficulty', { defaultValue: 'Difficulty' })}
                  </span>
                  <span className="font-semibold text-white">
                    {topic.difficulty}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">
                    {t('topics.scaleLevel', { defaultValue: 'Scale' })}
                  </span>
                  <span className="font-semibold text-white">
                    {topic.recommendedScaleLevel || 'N/A'}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* CTA Button */}
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => {
              if (!slug) return;
              document.getElementById('lesson')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {completionStatus === 'COMPLETED'
              ? t('topics.review', { defaultValue: 'Review Content' })
              : t('topics.startLearning', { defaultValue: 'Start Learning' })}
          </Button>
        </div>
      </div>

      {/* Structured lesson: published content only, with real section progress. */}
      {topic.lesson && (
        <LessonView
          topic={topic}
          progress={progress}
          isUpdating={updateProgress.isPending}
          isCompleting={completeTopic.isPending}
          onToggleSection={(blockId) => {
            if (!slug) return;
            updateProgress.mutate({
              topicId: slug,
              language: i18n.language,
              completedBlockId: blockId,
              lastBlockId: blockId,
            });
          }}
          onComplete={() => {
            if (slug) completeTopic.mutate({ topicId: slug, language: i18n.language });
          }}
        />
      )}
    </div>
  );
};
