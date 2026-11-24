import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSystems } from '../hooks';
import { Card, CardBody, CardSkeleton } from '../components/common';
import { getSystemColor } from '../lib/theme';

export const SystemsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: systems, isLoading } = useSystems();

  const handleSystemClick = (systemSlug: string) => {
    navigate(`/anatomy/systems/${systemSlug}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {t('nav.systems')}
        </h1>
        <p className="text-lg text-gray-600">
          {t('systems.description') ||
            'Explore the nine major systems of the human body and master their anatomy.'}
        </p>
      </div>

      {/* Systems Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : systems?.data && systems.data.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {systems.data.map((system) => {
            const systemColor = getSystemColor(system.name);
            const topicsCount = system._count?.topics || system.topicsCount || 0;

            return (
              <div key={system.id}>
                <Card
                  className={`cursor-pointer overflow-hidden transition-all hover:shadow-lg h-full border-2`}
                  onClick={() => handleSystemClick(system.slug)}
                  hoverable
                >
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: systemColor.color }}
                  />

                  <CardBody className="space-y-4" style={{ borderColor: systemColor.color, backgroundColor: systemColor.light }}>
                    {/* System Name */}
                    <div>
                      <h2
                        className="text-xl font-bold"
                        style={{ color: systemColor.dark }}
                      >
                        {system.name}
                      </h2>
                    </div>

                    {/* Description */}
                    {system.description && (
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {system.description}
                      </p>
                    )}

                    {/* Topics Count */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                      <span className="text-sm font-medium text-gray-600">
                        {topicsCount}{' '}
                        {t('topics.topics', { defaultValue: 'Topics' })}
                      </span>
                      <ChevronRight
                        size={20}
                        style={{ color: systemColor.color }}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </CardBody>
                </Card>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-gray-600 mb-4">
              {t('common.noData', { defaultValue: 'No systems available' })}
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
