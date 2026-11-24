import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Zap,
  BookOpen,
  Volume2,
} from 'lucide-react';
import { useTopic, useTopicProgress } from '../hooks';
import { Card, CardBody, Badge, Button, CardSkeleton } from '../components/common';
import { VideoPlayer } from '../components/VideoPlayer';
import { getSystemColor } from '../lib/theme';

export const TopicDetailPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const { data: topic, isLoading } = useTopic(slug || '');
  const { data: progress } = useTopicProgress(slug || '');
  const [hasRead, setHasRead] = useState(false);
  const [hasWatchedVideo, setHasWatchedVideo] = useState(false);

  useEffect(() => {
    if (hasRead && hasWatchedVideo && progress) {
      // Mark as completed when user has interacted with content
    }
  }, [hasRead, hasWatchedVideo, progress]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            <ArrowLeft size={20} />
            {t('common.back', { defaultValue: 'Back' })}
          </Button>
        </div>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="space-y-8">
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft size={20} />
          {t('common.back', { defaultValue: 'Back' })}
        </Button>
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-gray-600 mb-4">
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
      {/* Header Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
          {t('common.back', { defaultValue: 'Back' })}
        </Button>
        <span className="text-sm font-medium text-gray-600">
          {t('common.module', { defaultValue: 'Module' })}
        </span>
      </div>

      {/* Title Section */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {topic.title}
            </h1>
            <p className="text-lg text-gray-600">{topic.system?.name}</p>
          </div>
          <Badge
            variant="primary"
            size="lg"
          >
            {t(`difficulty.${topic.difficulty.toLowerCase()}`, {
              defaultValue: topic.difficulty,
            })}
          </Badge>
        </div>
      </div>

      {/* Progress Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200">
        <CardBody className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {t('progress.yourProgress', {
                  defaultValue: 'Your Progress',
                })}
              </h3>
              <p className="text-sm text-gray-600">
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
            {completionStatus === 'COMPLETED' && (
              <CheckCircle2 className="text-green-600" size={40} />
            )}
          </div>

          <div className="w-full bg-blue-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-sm font-medium text-blue-900">
            {progressPercentage}% {t('progress.complete', { defaultValue: 'Complete' })}
          </p>
        </CardBody>
      </Card>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Video & Description */}
        <div className="lg:col-span-2 space-y-8">
          {topic.videoUrl ? (
            <div>
              <VideoPlayer
                url={topic.videoUrl}
                title={topic.title}
                poster={topic.imageUrl || undefined}
              />
              <button
                onClick={() => setHasWatchedVideo(true)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
              >
                <CheckCircle2 size={16} />
                {t('topics.markVideoWatched', {
                  defaultValue: 'Mark as watched',
                })}
              </button>
            </div>
          ) : (
            <Card className="bg-gray-100">
              <CardBody className="text-center py-16">
                <Volume2 className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600 mb-2">
                  {t('topics.noVideo', {
                    defaultValue: 'No video available for this topic',
                  })}
                </p>
                {topic.imageUrl && (
                  <img
                    src={topic.imageUrl}
                    alt={topic.title}
                    className="mt-4 rounded-lg max-w-full h-auto"
                  />
                )}
              </CardBody>
            </Card>
          )}

          {topic.description && (
            <div>
              <Card>
                <CardBody className="space-y-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {t('topics.overview', { defaultValue: 'Overview' })}
                  </h2>
                  <p className="text-gray-700 leading-relaxed">
                    {typeof topic.description === 'string'
                      ? topic.description
                      : topic.description.en || ''}
                  </p>
                  <button
                    onClick={() => setHasRead(true)}
                    className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
                  >
                    <CheckCircle2 size={16} />
                    {t('topics.markRead', { defaultValue: 'Mark as read' })}
                  </button>
                </CardBody>
              </Card>
            </div>
          )}

          {topic.content && (
            <div>
              <Card>
                <CardBody className="space-y-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {t('topics.detailedContent', {
                      defaultValue: 'Detailed Content',
                    })}
                  </h2>
                  <div className="prose prose-sm max-w-none">
                    {typeof topic.content === 'string'
                      ? topic.content
                      : topic.content.en || ''}
                  </div>
                </CardBody>
              </Card>
            </div>
          )}
        </div>

        {/* Right Column - Info Sidebar */}
        <div className="space-y-6">
          <Card className="border-2" style={{ borderColor: systemColor.color }}>
            <div
              className="h-1 w-full"
              style={{ backgroundColor: systemColor.color }}
            />
            <CardBody className="space-y-3">
              <h3
                className="font-semibold"
                style={{ color: systemColor.dark }}
              >
                {t('topics.system', { defaultValue: 'System' })}
              </h3>
              <p className="text-sm">{topic.system?.name}</p>
              {topic.system?.description && (
                <p className="text-xs text-gray-600">
                  {topic.system.description}
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody className="space-y-3">
              <h3 className="font-semibold text-gray-900">
                {t('topics.features', { defaultValue: 'Features' })}
              </h3>
              <div className="space-y-2">
                {topic.has3DContent && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-gray-700">
                      {t('topics.has3D', { defaultValue: '3D Model' })}
                    </span>
                  </div>
                )}
                {topic.hasAnimation && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-purple-500 rounded-full" />
                    <span className="text-gray-700">
                      {t('topics.hasAnimation', { defaultValue: 'Animation' })}
                    </span>
                  </div>
                )}
                {topic.videoUrl && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-gray-700">
                      {t('topics.hasVideo', { defaultValue: 'Video' })}
                    </span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="space-y-4">
              <h3 className="font-semibold text-gray-900">
                {t('topics.studyStats', { defaultValue: 'Study Stats' })}
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Clock size={18} className="text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-600">
                      {t('topics.estimatedTime', {
                        defaultValue: 'Est. Time',
                      })}
                    </p>
                    <p className="font-semibold text-gray-900">15-20 min</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Zap size={18} className="text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-600">
                      {t('topics.difficulty', { defaultValue: 'Difficulty' })}
                    </p>
                    <p className="font-semibold text-gray-900">
                      {topic.difficulty}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <BookOpen size={18} className="text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-600">
                      {t('topics.scaleLevel', { defaultValue: 'Scale' })}
                    </p>
                    <p className="font-semibold text-gray-900">
                      {topic.recommendedScaleLevel || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => setHasRead(true)}
          >
            {completionStatus === 'COMPLETED'
              ? t('topics.review', { defaultValue: 'Review Content' })
              : t('topics.startLearning', { defaultValue: 'Start Learning' })}
          </Button>
        </div>
      </div>
    </div>
  );
};
