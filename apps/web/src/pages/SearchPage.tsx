import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Loader, AlertCircle } from 'lucide-react';
import { useSearch } from '../hooks';
import { Card, CardBody, Input } from '../components/common';
import { getSystemColor } from '../lib/theme';

export const SearchPage = () => {
  const { t } = useTranslation();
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

  const { data: searchResults, isLoading, error } = useSearch({
    query: debouncedQuery,
  });

  const hasResults =
    searchResults?.results &&
    ((searchResults.results.systems?.results?.length || 0) > 0 || (searchResults.results.topics?.results?.length || 0) > 0);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {t('nav.search', { defaultValue: 'Search' })}
        </h1>
        <p className="text-lg text-gray-600">
          {t('search.description') ||
            'Search across all systems, topics, and anatomical structures.'}
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
        <Input
          type="text"
          placeholder={t('search.placeholder', {
            defaultValue: 'Search systems, topics, structures...',
          })}
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          className="pl-10 text-lg py-3"
          autoFocus
        />
        {isLoading && localQuery && (
          <Loader className="absolute right-3 top-3.5 text-blue-500 animate-spin" size={20} />
        )}
      </div>

      {/* Results or Empty State */}
      {!localQuery ? (
        <Card>
          <CardBody className="text-center py-12">
            <Search className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 mb-2">
              {t('search.startTyping', {
                defaultValue: 'Start typing to search',
              })}
            </p>
            <p className="text-sm text-gray-500">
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
            <Loader className="mx-auto text-blue-500 animate-spin mb-4" size={48} />
            <p className="text-gray-600">
              {t('search.searching', { defaultValue: 'Searching...' })}
            </p>
          </CardBody>
        </Card>
      ) : error ? (
        <Card className="border-2 border-red-200 bg-red-50">
          <CardBody className="flex items-start gap-4">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">
                {t('search.error', { defaultValue: 'Search Error' })}
              </h3>
              <p className="text-red-700 text-sm">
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
            <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 mb-2">
              {t('search.noResults', {
                defaultValue: 'No results found',
              })}
            </p>
            <p className="text-sm text-gray-500">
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
              <h2 className="text-2xl font-bold text-gray-900">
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
                        <h3
                          className="text-lg font-bold"
                          style={{ color: systemColor.dark }}
                        >
                          {system.name}
                        </h3>
                        <p className="text-xs text-gray-600 pt-2 border-t">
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
              <h2 className="text-2xl font-bold text-gray-900">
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
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {topic.title}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 border-t pt-2">
                          <span>Difficulty: {topic.difficulty}</span>
                        </div>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="text-center pt-4 border-t">
            <p className="text-sm text-gray-600">
              {t('search.showingResults', {
                count: (searchResults?.results?.topics?.results?.length || 0) +
                  (searchResults?.results?.systems?.results?.length || 0),
                defaultValue: `Showing results for "${localQuery}"`,
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
