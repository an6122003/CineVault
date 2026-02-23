import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X, Clock, TrendingUp, Sparkles, Trash2, ChevronRight, List } from 'lucide-react';
import Navigation from '../components/Navigation';
import { movieService, getImageUrl, CATEGORIES } from '../services/movieService';
import { t } from '../services/i18n';
import { MovieBase } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { storageService } from '../services/storageService';

const Search: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieBase[]>([]);
  const [loading, setLoading] = useState(false);

  // History and Recommendations state
  const [recentKeywords, setRecentKeywords] = useState<string[]>([]);
  const [recentMovies, setRecentMovies] = useState<MovieBase[]>([]);
  const [recommendations, setRecommendations] = useState<MovieBase[]>([]);
  const [trending, setTrending] = useState<MovieBase[]>([]);

  // Load initial data
  useEffect(() => {
    setRecentKeywords(storageService.getSearchKeywords());
    setRecentMovies(storageService.getSearchMovies());

    // Fetch suggestions/recommendations
    movieService.getFeaturedMovies().then(res => {
      if (res.items) {
        setTrending(res.items.slice(0, 10));
        setRecommendations(res.items.slice(10, 20));
      }
    }).catch(console.error);
  }, []);

  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(async () => {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length > 1) {
        setLoading(true);
        try {
          const data = await movieService.searchMovies(trimmedQuery);
          if (data.data?.items) {
            setResults(data.data.items);
            // Only add to history if we actually have some results or if needed
            storageService.addSearchKeyword(trimmedQuery);
            setRecentKeywords(storageService.getSearchKeywords());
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
    }, 600);

    return () => clearTimeout(timer);
  }, [query]);

  const handleMovieClick = (movie: MovieBase) => {
    storageService.addSearchMovie(movie);
    setRecentMovies(storageService.getSearchMovies());
  };

  const removeKeyword = (e: React.MouseEvent, kw: string) => {
    e.stopPropagation();
    storageService.removeSearchKeyword(kw);
    setRecentKeywords(storageService.getSearchKeywords());
  };

  const clearKeywords = () => {
    storageService.clearSearchKeywords();
    setRecentKeywords([]);
  };

  const clearRecentMovies = () => {
    storageService.clearSearchMovies();
    setRecentMovies([]);
  };

  const handleRemoveRecentMovie = (e: React.MouseEvent, movie: MovieBase) => {
    storageService.removeSearchMovie(movie.slug);
    setRecentMovies(storageService.getSearchMovies());
  };

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <Navigation showTopNav={false} />

      <div className="flex-1 pb-24 px-4 pt-[env(safe-area-inset-top)] md:pt-24 animate-fade-in">
        <div className="max-w-7xl mx-auto mt-4">

          {/* Search Bar */}
          <div className="sticky top-0 md:static z-40 bg-background/95 backdrop-blur-sm pt-2 pb-4 md:pt-0 md:pb-4 md:mb-8 -mx-4 px-4 md:mx-0 md:px-0 border-b border-white/5 md:border-none">
            <div className="flex items-center gap-4 mb-4 md:mb-6">
              <BackButton to="/" />
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">{t('search_title')}</h1>
            </div>
            <div className="relative max-w-2xl group">
              <div className="absolute inset-0 bg-primary/5 blur-2xl rounded-2xl group-focus-within:bg-primary/10 transition-all" />
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={20} />
              <input
                type="text"
                placeholder={t('search_placeholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-surface-light/40 backdrop-blur-xl text-white pl-12 pr-10 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/30 focus:bg-surface-light transition-all placeholder:text-gray-500 shadow-xl relative z-10 font-medium"
                autoFocus
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white z-20"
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
                  <div key={i} className="aspect-[2/3] bg-surface-light/20 animate-pulse rounded-2xl"></div>
                ))}
              </div>
            ) : query.trim().length > 1 ? (
              /* Search Results */
              <div>
                <div className="flex items-center justify-between mb-6">
                  <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">
                    Showing results for <span className="text-primary">"{query}"</span>
                  </p>
                  <p className="text-gray-500 text-xs font-bold">{results.length} items found</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                  {results.map((movie) => (
                    <div key={movie._id} onClick={() => handleMovieClick(movie)}>
                      <MovieCard movie={movie} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Discovery Mode */
              <div className="space-y-12 animate-fade-in">

                {/* Categories Shortcut */}
                <section>
                  <div className="flex items-center gap-2 text-gray-400 mb-4">
                    <List size={18} />
                    <h2 className="text-sm font-bold uppercase tracking-wider">Browse by genre</h2>
                  </div>
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {CATEGORIES.slice(0, 12).map(cat => (
                      <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="bg-white/5 hover:bg-primary hover:text-black border border-white/5 md:px-5 md:py-3 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-black transition-all"
                      >
                        {cat.name}
                      </Link>
                    ))}
                    <Link
                      to="/category/phim-le"
                      className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-black md:px-6 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-black transition-all"
                    >
                      View All Genres <ChevronRight size={14} className="inline ml-1" />
                    </Link>
                  </div>
                </section>

                {/* Recent Keywords */}
                {recentKeywords.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock size={18} />
                        <h2 className="text-sm font-bold uppercase tracking-wider">Recent Searches</h2>
                      </div>
                      <button onClick={clearKeywords} className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-red-400 transition-colors">Clear All</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentKeywords.map((kw, i) => (
                        <div
                          key={i}
                          className="group flex items-center bg-white/5 hover:bg-white/10 border border-white/5 rounded-full transition-all"
                        >
                          <button
                            onClick={() => setQuery(kw)}
                            className="pl-4 pr-1 py-2 text-xs md:text-sm font-bold text-gray-300 hover:text-white transition-all"
                          >
                            {kw}
                          </button>
                          <button
                            onClick={(e) => removeKeyword(e, kw)}
                            className="pr-3 pl-1 py-2 text-gray-500 hover:text-red-400 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          >
                            <X size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Recently Viewed Movies */}
                {recentMovies.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Sparkles size={18} />
                        <h2 className="text-sm font-bold uppercase tracking-wider">Recently Viewed</h2>
                      </div>
                      <button onClick={clearRecentMovies} className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-red-400 transition-colors">Clear All</button>
                    </div>
                    <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                      {recentMovies.map(movie => (
                        <div key={movie._id} className="shrink-0 w-28 md:w-36 lg:w-40">
                          <MovieCard
                            movie={movie}
                            onRemove={handleRemoveRecentMovie}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Trending Movies */}
                <section>
                  <div className="flex items-center gap-2 text-primary mb-6">
                    <TrendingUp size={18} />
                    <h2 className="text-sm font-bold uppercase tracking-wider">Trending on Lọ Phim</h2>
                  </div>
                  <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                    {trending.map(movie => (
                      <div key={movie._id} className="shrink-0 w-32 md:w-44 lg:w-48">
                        <MovieCard movie={movie} />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recommended Section */}
                {recommendations.length > 0 && (
                  <section>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-1 h-6 bg-yellow-400 rounded-full" />
                      <h2 className="text-lg font-black text-white">Recommended for You</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                      {recommendations.map((movie) => (
                        <MovieCard key={movie._id} movie={movie} />
                      ))}
                    </div>
                  </section>
                )}

              </div>
            )
            }

            {!loading && query.trim().length > 1 && results.length === 0 && (
              <div className="text-center text-gray-500 mt-20 py-12 bg-surface-light/10 rounded-3xl border border-dashed border-white/5">
                <SearchIcon size={48} className="mx-auto mb-4 opacity-10" />
                <p className="text-lg">{t('search_no_results')} "<span className="text-white font-bold">{query}</span>"</p>
                <p className="text-sm text-gray-600 mt-2">Try searching for something else or browse trending movies below.</p>

                <button
                  onClick={() => setQuery('')}
                  className="mt-6 bg-white/5 hover:bg-white/10 text-white px-6 py-2 rounded-full text-sm font-bold transition-all"
                >
                  Clear search
                </button>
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