import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import Navigation from '../components/Navigation';
import { movieService, getImageUrl } from '../services/movieService';
import { t } from '../services/i18n';
import { MovieBase } from '../types';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Footer from '../components/Footer';

import BackButton from '../components/BackButton';

const Search: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieBase[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length > 1) {
        setLoading(true);
        try {
          const data = await movieService.searchMovies(query);
          if (data.data?.items) {
            setResults(data.data.items);
          } else {
            setResults([]);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <Navigation showTopNav={false} />

      <div className="flex-1 pb-24 px-4 pt-[env(safe-area-inset-top)] md:pt-24 animate-fade-in">
        <div className="max-w-7xl mx-auto mt-4">

          {/* Search Bar */}
          <div className="sticky top-0 md:static z-40 bg-background/95 backdrop-blur-sm pt-2 pb-4 md:pt-0 md:pb-4 md:mb-8 -mx-4 px-4 md:mx-0 md:px-0 border-b border-white/5 md:border-none">
            <div className="flex items-center gap-4 mb-4 md:mb-6">
              <BackButton to="/" />
              <h1 className="text-2xl md:text-4xl font-bold text-white">{t('search_title')}</h1>
            </div>
            <div className="relative max-w-2xl">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder={t('search_placeholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-surface text-white pl-12 pr-10 py-4 rounded-2xl outline-none border border-transparent focus:border-primary/50 transition-all placeholder:text-gray-500 shadow-lg"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 md:mt-8">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="aspect-[2/3] bg-surface animate-pulse rounded-2xl"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {results.map((movie) => (
                  <MovieCard key={movie._id} movie={movie} />
                ))}
              </div>
            )}

            {!loading && query.length > 1 && results.length === 0 && (
              <div className="text-center text-gray-500 mt-20">
                <p className="text-lg">{t('search_no_results')} "<span className="text-white">{query}</span>"</p>
              </div>
            )}

            {!loading && query.length === 0 && (
              <div className="text-center text-gray-600 mt-20">
                <SearchIcon size={48} className="mx-auto mb-4 opacity-20" />
                <p>Start typing to search for movies...</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Search;