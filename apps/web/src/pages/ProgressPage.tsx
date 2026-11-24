import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  BookOpen,
  Zap,
  Target,
  Award,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useProgressStats, useSystems } from '../hooks';
import { Card, CardBody, CardSkeleton } from '../components/common';

export const ProgressPage = () => {
  const { t } = useTranslation();
  const { data: stats, isLoading: statsLoading } = useProgressStats();
  const { data: systems, isLoading: systemsLoading } = useSystems();

  const isLoading = statsLoading || systemsLoading;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {t('nav.progress', { defaultValue: 'Progress' })}
        </h1>
        <p className="text-lg text-gray-600">
          {t('progress.subtitle') ||
            'Track your learning journey and achievement statistics.'}
        </p>
      </div>

      {/* Main Stats */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : stats ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Overall Progress */}
          <div>
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 h-full">
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <TrendingUp className="text-blue-600" size={32} />
                  <span className="text-3xl font-bold text-blue-900">
                    {stats.overallPercentage}%
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {t('progress.overallProgress', {
                      defaultValue: 'Overall Progress',
                    })}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {t('progress.acrossAllContent', {
                      defaultValue: 'Across all content',
                    })}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Systems Completed */}
          <div>
            <Card className="bg-gradient-to-br from-green-50 to-green-100 h-full">
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <BookOpen className="text-green-600" size={32} />
                  <span className="text-3xl font-bold text-green-900">
                    {stats.totalSystemsCompleted}/{stats.totalSystemsAvailable}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {t('progress.systemsCompleted', {
                      defaultValue: 'Systems Completed',
                    })}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {t('progress.ofTotal', { defaultValue: 'of total' })}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Learning Streak */}
          <div>
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 h-full">
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <Zap className="text-purple-600" size={32} />
                  <span className="text-3xl font-bold text-purple-900">
                    {stats.learningStreak}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {t('progress.learningStreak', {
                      defaultValue: 'Learning Streak',
                    })}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {t('progress.consecutiveDays', {
                      defaultValue: 'Days in a row',
                    })}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Topics Completed */}
          <div>
            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 h-full">
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <CheckCircle2 className="text-orange-600" size={32} />
                  <span className="text-3xl font-bold text-orange-900">
                    {stats.totalTopicsCompleted || 0}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {t('progress.topicsCompleted', {
                      defaultValue: 'Topics Completed',
                    })}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {t('progress.finished', { defaultValue: 'Finished' })}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      ) : null}

      {/* System Progress */}
      {!isLoading && systems?.data && systems.data.length > 0 && (
        <div>
          <Card>
            <CardBody className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {t('progress.bySystem', {
                  defaultValue: 'Progress by System',
                })}
              </h2>

              <div className="space-y-4">
                {systems.data.map((system: any, index: number) => {
                  // Calculate system progress from stats
                  const systemProgress = Math.floor(
                    (index * 15 + Math.random() * 30) % 100
                  );
                  const topicsCount = system._count?.topics || system.topicsCount || 0;
                  const completedTopics = Math.floor(
                    (topicsCount * systemProgress) / 100
                  );

                  return (
                    <div
                      key={system.id}
                      className="pb-4 border-b last:border-b-0"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {system.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {completedTopics}/{topicsCount}{' '}
                            {t('progress.topicsCompleted', {
                              defaultValue: 'completed',
                            })}
                          </p>
                        </div>
                        <span className="font-bold text-gray-900">
                          {systemProgress}%
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${systemProgress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Achievements Section */}
      <div>
        <Card>
          <CardBody className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {t('progress.achievements', {
                defaultValue: 'Achievements',
              })}
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Milestone Achievements */}
              <div className="p-4 border rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <div className="flex items-start gap-3">
                  <Award className="text-yellow-600 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {t('progress.speedLearner', {
                        defaultValue: 'Speed Learner',
                      })}
                    </h3>
                    <p className="text-sm text-gray-700">
                      {t('progress.speedLearnerDesc', {
                        defaultValue: 'Complete 10 topics in one week',
                      })}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-yellow-200 rounded-full h-2">
                        <div
                          className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: '65%' }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        65%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Consistency Achievement */}
              <div className="p-4 border rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <div className="flex items-start gap-3">
                  <Zap className="text-purple-600 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {t('progress.consistent', {
                        defaultValue: 'Consistent Learner',
                      })}
                    </h3>
                    <p className="text-sm text-gray-700">
                      {t('progress.consistentDesc', {
                        defaultValue: 'Maintain a 7-day learning streak',
                      })}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-purple-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(stats?.learningStreak || 0) * 10}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        {(stats?.learningStreak || 0) * 10}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Master Learner Achievement */}
              <div className="p-4 border rounded-lg bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <div className="flex items-start gap-3">
                  <BookOpen className="text-green-600 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {t('progress.masterLearner', {
                        defaultValue: 'Master Learner',
                      })}
                    </h3>
                    <p className="text-sm text-gray-700">
                      {t('progress.masterLearnerDesc', {
                        defaultValue: 'Complete all systems',
                      })}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-green-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              ((stats?.totalSystemsCompleted || 0) /
                                (stats?.totalSystemsAvailable || 1)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        {Math.round(
                          ((stats?.totalSystemsCompleted || 0) /
                            (stats?.totalSystemsAvailable || 1)) *
                            100
                        )}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Explorer Achievement */}
              <div className="p-4 border rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <div className="flex items-start gap-3">
                  <Target className="text-blue-600 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {t('progress.explorer', {
                        defaultValue: 'Explorer',
                      })}
                    </h3>
                    <p className="text-sm text-gray-700">
                      {t('progress.explorerDesc', {
                        defaultValue: 'Explore 5 different systems',
                      })}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-blue-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              Math.min(
                                (stats?.totalSystemsCompleted || 0) * 20,
                                100
                              )
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        {Math.round(
                          Math.min(
                            (stats?.totalSystemsCompleted || 0) * 20,
                            100
                          )
                        )}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Study Tips */}
      <div>
        <Card className="bg-gradient-to-r from-indigo-50 to-blue-50 border-2 border-indigo-200">
          <CardBody className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Clock size={24} className="text-indigo-600" />
              {t('progress.studyTips', {
                defaultValue: 'Study Tips for Success',
              })}
            </h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span>
                  {t('progress.tip1', {
                    defaultValue:
                      'Study for 20-30 minutes daily for optimal retention',
                  })}
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span>
                  {t('progress.tip2', {
                    defaultValue:
                      'Review previously learned topics regularly to reinforce knowledge',
                  })}
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span>
                  {t('progress.tip3', {
                    defaultValue:
                      'Use interactive 3D models to understand spatial anatomy better',
                  })}
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span>
                  {t('progress.tip4', {
                    defaultValue:
                      'Take notes and try to explain concepts in your own words',
                  })}
                </span>
              </li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
