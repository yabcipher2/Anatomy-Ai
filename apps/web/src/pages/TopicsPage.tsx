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
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: topics, isLoading } = useTopics({ language: i18n.language });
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
        <h1 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
          {t('nav.topics', { defaultValue: 'Topics' })}
        </h1>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          {t('topics.description') ||
            'Browse all anatomical topics organized by complexity level.'}
        </p>
      </div>

      {/* Filters Section */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute start-3 top-3 text-slate-500" size={20} aria-hidden="true" />
          <Input
            type="text"
            placeholder={t('common.search', { defaultValue: 'Search...' })}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="ps-10"
          />
        </div>

        {/* Difficulty Filter */}
        <div className="flex flex-wrap gap-2">
          <div className="flex w-full items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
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
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    selectedDifficulty === difficulty
                      ? 'bg-cyan-400/15 text-cyan-100 ring-1 ring-inset ring-cyan-400/30'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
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
        <p className="text-sm text-slate-500">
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
                      <h3 className="mb-1 text-base font-semibold text-white">
                        {topic.title}
                      </h3>
                      {topic.description &&
                        typeof topic.description === 'string' && (
                          <p className="text-sm text-slate-400 line-clamp-2">
                            {topic.description}
                          </p>
                        )}
                    </div>

                    {/* Badges */}
                    <div className="flex flex-col gap-2 items-end">
                      <Badge
                        variant="primary"
                        size="sm"
                        className="border border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
                      >
                        {topic.system?.name}
                      </Badge>
                      <Badge
                        variant="secondary"
                        size="sm"
                        className="border border-white/10 bg-white/[0.06] text-slate-300"
                      >
                        {t(difficultyLabels[topic.difficulty as DifficultyLevel])}
                      </Badge>
                    </div>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap gap-4 border-t border-white/[0.07] pt-3 text-xs text-slate-500">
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
            <p className="mb-4 text-sm text-slate-400">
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
