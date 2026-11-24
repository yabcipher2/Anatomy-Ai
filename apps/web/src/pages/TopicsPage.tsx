import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { useTopics } from '../hooks';
import { Card, CardBody, CardSkeleton, Badge, Input } from '../components/common';
import { getSystemColor } from '../lib/theme';
import type { DifficultyLevel } from '../types';

const difficultyLabels: Record<DifficultyLevel, string> = {
  BEGINNER: 'difficulty.beginner',
  INTERMEDIATE: 'difficulty.intermediate',
  ADVANCED: 'difficulty.advanced',
};

export const TopicsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: topics, isLoading } = useTopics();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    DifficultyLevel | 'ALL'
  >('ALL');

  // Filter topics
  const filteredTopics = (topics?.topics || []).filter((topic: any) => {
    const matchesSearch =
      topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (topic.description &&
        typeof topic.description === 'string' &&
        topic.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDifficulty =
      selectedDifficulty === 'ALL' || topic.difficulty === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  const handleTopicClick = (topicSlug: string) => {
    navigate(`/anatomy/topics/${topicSlug}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {t('nav.topics', { defaultValue: 'Topics' })}
        </h1>
        <p className="text-lg text-gray-600">
          {t('topics.description') ||
            'Browse all anatomical topics organized by complexity level.'}
        </p>
      </div>

      {/* Filters Section */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <Input
            type="text"
            placeholder={t('common.search', { defaultValue: 'Search...' })}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Difficulty Filter */}
        <div className="flex flex-wrap gap-2">
          <div className="text-sm font-medium text-gray-700 w-full flex items-center gap-2">
            <Filter size={16} />
            {t('topics.filterByDifficulty', {
              defaultValue: 'Filter by Difficulty',
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map(
              (difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => setSelectedDifficulty(difficulty)}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    selectedDifficulty === difficulty
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {difficulty === 'ALL'
                    ? t('common.all', { defaultValue: 'All' })
                    : t(difficultyLabels[difficulty as DifficultyLevel])}
                </button>
              )
            )}
          </div>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-600">
          {t('topics.showing', {
            count: filteredTopics.length,
            defaultValue: `Showing ${filteredTopics.length} topic${
              filteredTopics.length !== 1 ? 's' : ''
            }`,
          })}
        </p>
      </div>

      {/* Topics List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredTopics.length > 0 ? (
        <div className="space-y-4">
          {filteredTopics.map((topic: any) => {
            const systemColor = getSystemColor(topic.system?.name);

            return (
              <Card
                key={topic.id}
                className="cursor-pointer overflow-hidden transition-all hover:shadow-lg"
                onClick={() => handleTopicClick(topic.slug)}
                hoverable
              >
                <div
                  className="h-1 w-full"
                  style={{ backgroundColor: systemColor.color }}
                />
                <CardBody className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {topic.title}
                      </h3>
                      {topic.description &&
                        typeof topic.description === 'string' && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {topic.description}
                          </p>
                        )}
                    </div>

                    {/* Badges */}
                    <div className="flex flex-col gap-2 items-end">
                      <Badge variant="primary" size="sm">
                        {topic.system?.name}
                      </Badge>
                      <Badge variant="primary" size="sm">
                        {t(difficultyLabels[topic.difficulty as DifficultyLevel])}
                      </Badge>
                    </div>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500 border-t pt-3">
                    {topic.has3DContent && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-blue-500 rounded-full" />
                        {t('topics.has3D', { defaultValue: '3D Content' })}
                      </span>
                    )}
                    {topic.hasAnimation && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-purple-500 rounded-full" />
                        {t('topics.hasAnimation', {
                          defaultValue: 'Animated',
                        })}
                      </span>
                    )}
                    {topic.videoUrl && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full" />
                        {t('topics.hasVideo', { defaultValue: 'Video' })}
                      </span>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-gray-600 mb-4">
              {t('topics.noTopicsFound', {
                defaultValue: 'No topics found matching your criteria.',
              })}
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
