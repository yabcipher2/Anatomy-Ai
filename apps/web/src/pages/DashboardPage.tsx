import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Brain, BookOpen, TrendingUp, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useProgressStats } from '../hooks';
import { Card, CardBody, CardSkeleton } from '../components/common';
import { Button } from '../components/common/Button';

export const DashboardPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { data: stats, isLoading } = useProgressStats();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {t('common.welcome')}, {user?.fullName}!
        </h1>
        <p className="text-lg text-gray-600">{t('dashboard.subtitle')}</p>
      </div>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : stats ? (
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between">
                <BookOpen className="text-blue-600" size={32} />
                <span className="text-3xl font-bold text-blue-900">
                  {stats.totalSystemsCompleted}/{stats.totalSystemsAvailable}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('dashboard.systemsCompleted')}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {t('dashboard.exploreAnatomy')}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100">
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between">
                <TrendingUp className="text-green-600" size={32} />
                <span className="text-3xl font-bold text-green-900">
                  {stats.overallPercentage}%
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('dashboard.overallProgress')}
                </h3>
                <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${stats.overallPercentage}%` }}
                  />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between">
                <Zap className="text-purple-600" size={32} />
                <span className="text-3xl font-bold text-purple-900">
                  {stats.learningStreak}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('dashboard.learningStreak')}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {t('dashboard.keepItUp')}
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : null}

      {/* CTA Section */}
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardBody className="text-center py-12">
          <Brain className="text-blue-600 mx-auto mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {t('dashboard.startLearning')}
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            {t('dashboard.exploreSystemsDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="primary" 
              size="lg"
              onClick={() => navigate('/anatomy/systems')}
            >
              {t('nav.systems')}
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/anatomy/search')}
            >
              {t('nav.search')}
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
