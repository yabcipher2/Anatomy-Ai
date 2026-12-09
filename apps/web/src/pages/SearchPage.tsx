import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Loader, AlertCircle } from 'lucide-react';
import { useSearch } from '../hooks';
import { Card, CardBody, Input } from '../components/common';
import { getSystemColor } from '../lib/theme';

export const SearchPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(localQuery);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(localQuery);
      setSearchParams({ q: localQuery }, { replace: true });
    }, 300);

    return () => clearTimeout(timer);
  }, [localQuery, setSearchParams]);

  // The selected language is part of the request and of the query key, so a
  // language change refetches instead of reusing an English response.
  const { data: searchResults, isLoading, error } = useSearch({
    query: debouncedQuery,
    language: i18n.language,
  });

  const hasResults =
    searchResults?.results &&
    ((searchResults.results.systems?.results?.length || 0) > 0 ||
      (searchResults.results.topics?.results?.length || 0) > 0 ||
      (searchResults.results.structures?.results?.length || 0) > 0);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
          {t('nav.search', { defaultValue: 'Search' })}
        </h1>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          {t('search.description') ||
            'Search across all systems, topics, and anatomical structures.'}
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute start-3 top-3.5 text-slate-500" size={20} aria-hidden="true" />
        <Input
          type="text"
          placeholder={t('search.placeholder', {
            defaultValue: 'Search systems, topics, structures...',
          })}
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          className="ps-10 py-3 text-base"
          autoFocus
        />
        {isLoading && localQuery && (
          <Loader className="absolute end-3 top-3.5 animate-spin text-cyan-300" size={20} aria-hidden="true" />
        )}
      </div>

      {/* Results or Empty State */}
      {!localQuery ? (
        <Card>
          <CardBody className="text-center py-12">
            <Search className="mx-auto mb-4 text-slate-600" size={48} aria-hidden="true" />
            <p className="mb-2 text-sm text-slate-400">
              {t('search.startTyping', {
                defaultValue: 'Start typing to search',
              })}
            </p>
            <p className="text-sm text-slate-500">
              {t('search.searchTip', {
                defaultValue:
                  'You can search for systems, topics, anatomical structures, and more.',
              })}
            </p>
          </CardBody>
        </Card>
      ) : isLoading ? (
        <Card>
          <CardBody className="text-center py-12">
            <Loader className="mx-auto mb-4 animate-spin text-cyan-300" size={48} aria-hidden="true" />
            <p className="text-sm text-slate-400">
              {t('search.searching', { defaultValue: 'Searching...' })}
            </p>
          </CardBody>
        </Card>
      ) : error ? (
        <Card className="border border-rose-400/30 bg-rose-400/[0.08]">
          <CardBody className="flex items-start gap-4">
            <AlertCircle className="mt-0.5 shrink-0 text-rose-300" size={24} aria-hidden="true" />
            <div>
              <h3 className="mb-1 text-sm font-semibold text-rose-100">
                {t('search.error', { defaultValue: 'Search Error' })}
              </h3>
              <p className="text-sm text-rose-200/80">
                {t('search.errorMessage', {
                  defaultValue: 'An error occurred while searching. Please try again.',
                })}
              </p>
            </div>
          </CardBody>
        </Card>
      ) : !hasResults ? (
        <Card>
          <CardBody className="text-center py-12">
            <AlertCircle className="mx-auto mb-4 text-slate-600" size={48} aria-hidden="true" />
            <p className="mb-2 text-sm text-slate-400">
              {t('search.noResults', {
                defaultValue: 'No results found',
              })}
            </p>
            <p className="text-sm text-slate-500">
              {t('search.tryDifferent', {
                defaultValue: 'Try searching with different keywords',
              })}
            </p>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Systems Results */}
          {searchResults?.results?.systems?.results && searchResults.results.systems.results.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                {t('search.systems', { defaultValue: 'Systems' })} (
                {searchResults.results.systems.results.length})
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {searchResults.results.systems.results.map((system: any) => {
                  const systemColor = getSystemColor(system.name);

                  return (
                    <Card
                      key={system.id}
                      className="cursor-pointer overflow-hidden transition-all hover:shadow-lg"
                      onClick={() => navigate(`/anatomy/systems/${system.slug}`)}
                      hoverable
                    >
                      <div
                        className="h-1 w-full"
                        style={{ backgroundColor: systemColor.color }}
                      />
                      <CardBody className="space-y-2">
                        <h3 className="text-base font-semibold text-white">{system.name}</h3>
                        <p className="border-t border-white/[0.07] pt-2 text-xs text-slate-500">
                          System from search results
                        </p>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Topics Results */}
          {searchResults?.results?.topics?.results && searchResults.results.topics.results.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                {t('topics.topics', { defaultValue: 'Topics' })} (
                {searchResults.results.topics.results.length})
              </h2>
              <div className="space-y-3">
                {searchResults.results.topics.results.map((topic: any) => {
                  return (
                    <Card
                      key={topic.id}
                      className="cursor-pointer overflow-hidden transition-all hover:shadow-lg"
                      onClick={() => navigate(`/anatomy/topics/${topic.slug}`)}
                      hoverable
                    >
                      <CardBody className="space-y-3">
                        <h3 className="mb-1 text-base font-semibold text-white">{topic.title}</h3>
                        {topic.titleEn && topic.titleEn !== topic.title && (
                          <p className="text-[11px] text-slate-500">{topic.titleEn}</p>
                        )}
                        {topic.description && (
                          <p className="text-sm text-slate-400">{topic.description}</p>
                        )}
                        {(topic.localization?.fallbackFields ?? []).some((field: string) =>
                          ['title', 'description'].includes(field)
                        ) && (
                          <p className="border-t border-white/[0.07] pt-2 text-[11px] text-slate-500">
                            {t('explorer3d.translationFallback')}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-4 border-t border-white/[0.07] pt-2 text-xs text-slate-500">
                          <span>Difficulty: {topic.difficulty}</span>
                        </div>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structure Results */}
          {searchResults?.results?.structures?.results && searchResults.results.structures.results.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                {t('anatomy.structures')} ({searchResults.results.structures.results.length})
              </h2>
              <div className="space-y-3">
                {searchResults.results.structures.results.map((structure: any) => {
                  const fallback = (structure.localization?.fallbackFields ?? []).includes('name');

                  return (
                    <Card
                      key={structure.id}
                      className="cursor-pointer overflow-hidden transition-all hover:shadow-lg"
                      onClick={() => navigate(`/anatomy/explorer/${structure.slug}`)}
                      hoverable
                    >
                      <CardBody className="space-y-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h3 className="text-base font-semibold text-white">{structure.name}</h3>
                          {structure.nameEn && structure.nameEn !== structure.name && (
                            <span className="text-xs text-slate-500">{structure.nameEn}</span>
                          )}
                        </div>
                        {structure.description && (
                          <p className="text-sm text-slate-400">{structure.description}</p>
                        )}
                        {fallback && (
                          <p className="border-t border-white/[0.07] pt-2 text-[11px] text-slate-500">
                            {t('explorer3d.translationFallback')}
                          </p>
                        )}
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="border-t border-white/[0.07] pt-4 text-center">
            <p className="text-sm text-slate-500">
              {t('search.showingResults', {
                count:
                  (searchResults?.results?.topics?.results?.length || 0) +
                  (searchResults?.results?.systems?.results?.length || 0) +
                  (searchResults?.results?.structures?.results?.length || 0),
                defaultValue: `Showing results for "${localQuery}"`,
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
