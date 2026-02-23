import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Info, Plus, Volume2, VolumeX, ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import { movieService, getImageUrl, CATEGORIES } from '../services/movieService';
import { storageService } from '../services/storageService';
import { t } from '../services/i18n';
import { MovieBase, WatchHistoryItem } from '../types';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import Navigation from '../components/Navigation';
import MovieRow from '../components/MovieRow';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import GenrePreferencesModal from '../components/GenrePreferencesModal';
import ConfirmModal from '../components/ConfirmModal';
import Footer from '../components/Footer';

// Helper to extract YouTube ID
const getYoutubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const Home: React.FC = () => {
  const location = useLocation();
  const [featuredMovies, setFeaturedMovies] = useState<MovieBase[]>([]);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [loadingHero, setLoadingHero] = useState(true);

  // Recommendation State
  const [forYouMovies, setForYouMovies] = useState<MovieBase[]>([]);
  const [forYouSubtitle, setForYouSubtitle] = useState<string>('');

  const [historyRecommendation, setHistoryRecommendation] = useState<{ title: string, slug: string } | null>(null);
  const [showPreferenceModal, setShowPreferenceModal] = useState(false);

  // Desktop Hero Logic
  const [desktopHeroIndex, setDesktopHeroIndex] = useState(0);

  // Trailer Logic State
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Settings State
  const settings = storageService.getSettings();

  // Playlist Modal State
  const [playlistMovie, setPlaylistMovie] = useState<MovieBase | null>(null);

  // History Removal State
  const [itemToRemove, setItemToRemove] = useState<WatchHistoryItem | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const refreshRecommendations = async () => {
    const hist = storageService.getRecentHistory();
    const prefs = storageService.getPreferences();

    // 1. Calculate "For You" (Mixed from User Preferences)
    if (prefs.likedGenres.length > 0) {
      // Pick random 3 genres to mix
      const shuffledGenres = [...prefs.likedGenres].sort(() => 0.5 - Math.random());
      const selectedGenres = shuffledGenres.slice(0, 3);

      // Generate Subtitle
      const genreNames = selectedGenres.map(slug => CATEGORIES.find(c => c.slug === slug)?.name).filter(Boolean);
      setForYouSubtitle(`Based on ${genreNames.join(', ')}`);

      try {
        // Fetch from each
        const promises = selectedGenres.map(slug => movieService.getMoviesByCategory(slug, 1, 12));
        const results = await Promise.all(promises);

        let mixed: MovieBase[] = [];
        results.forEach(res => {
          if (res.data?.items) mixed.push(...res.data.items);
        });

        // Shuffle and Deduplicate
        mixed = mixed.sort(() => 0.5 - Math.random());
        const seen = new Set();
        const uniqueMixed = mixed.filter(m => {
          const duplicate = seen.has(m._id);
          seen.add(m._id);
          return !duplicate;
        });

        setForYouMovies(uniqueMixed.slice(0, 20));
      } catch (e) {
        console.error("Failed to fetch For You mix", e);
      }
    } else {
      setForYouMovies([]);
      setForYouSubtitle('');
    }

    // 2. Calculate "Because you watched" (Robust Logic)
    if (hist.length > 0) {
      // Iterate through history to find a movie with a VALID, SPECIFIC category
      let chosenRec: { title: string, slug: string } | null = null;

      // Generic/Bad Categories to ignore
      const ignoredSlugs = ['phim-le', 'phim-bo', 'phim-moi', 'hoat-hinh', 'tv-shows', 'sap-chieu'];

      // We look at the last 3 watched items
      const recentItems = hist.slice(0, 3);

      for (const item of recentItems) {
        let candidateCat: { slug: string, name: string } | undefined;

        // A. Check cached categories
        if (item.categories && item.categories.length > 0) {
          // Try to find a non-ignored category
          candidateCat = item.categories.find(c => !ignoredSlugs.includes(c.slug));
        }

        // B. If not found, we might need to fetch detail (if it wasn't cached)
        // But doing async inside this loop is tricky. 
        // We assume categories are cached properly by Detail/Player now.
        // If strictly no specific category found, we might accept 'hoat-hinh' if it's Anime
        if (!candidateCat && item.categories) {
          // Check if it's anime
          if (item.categories.some(c => c.slug === 'hoat-hinh')) {
            candidateCat = { slug: 'hoat-hinh', name: 'Hoạt Hình' };
          }
        }

        if (candidateCat) {
          chosenRec = {
            title: `Because you watched "${item.movie.name}"`,
            slug: candidateCat.slug
          };
          break; // Found a good one
        }
      }

      // If still nothing, fallback to the very last one even if generic, but maybe try Country?
      // For now, just reset if nothing good found to avoid bad recs
      setHistoryRecommendation(chosenRec);

    } else {
      setHistoryRecommendation(null);
    }
  };

  const handleRemoveFromHistory = (e: React.MouseEvent, item: WatchHistoryItem) => {
    setItemToRemove(item);
  };

  const confirmRemove = () => {
    if (itemToRemove) {
      storageService.removeFromHistory(itemToRemove.movie.slug);
      setHistory(storageService.getRecentHistory());
      setItemToRemove(null);
      // Refresh recommendations as they depend on history
      refreshRecommendations();
    }
  };

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const featuredData = await movieService.getFeaturedMovies();
        if (featuredData.items && featuredData.items.length > 0) {
          const topMovies = featuredData.items.slice(0, 10);
          setFeaturedMovies(topMovies);
          if (topMovies.length > 0) setActiveSlug(topMovies[0].slug);
        }
      } catch (error) {
        console.error("Error fetching hero data:", error);
      } finally {
        setLoadingHero(false);
      }
    };

    setHistory(storageService.getRecentHistory());
    refreshRecommendations();
    fetchHero();
  }, [location.pathname]); // Refresh when navigating back to home

  // Mobile Intersection Observer
  useEffect(() => {
    if (loadingHero || featuredMovies.length === 0 || window.innerWidth >= 768) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const slug = entry.target.getAttribute('data-slug');
            if (slug) setActiveSlug(slug);
          }
        });
      },
      {
        root: scrollRef.current,
        threshold: 0.6,
      }
    );

    cardRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loadingHero, featuredMovies]);

  // Trailer Timer Logic
  useEffect(() => {
    if (!activeSlug || settings.performanceMode === 'light') return;

    setShowTrailer(false);
    setTrailerId(null);
    setIsMuted(true);

    const timer = setTimeout(async () => {
      try {
        const detail = await movieService.getMovieDetail(activeSlug);
        const yId = getYoutubeId(detail.movie.trailer_url);
        if (yId) {
          setTrailerId(yId);
          setShowTrailer(true);
        }
      } catch (e) {
        console.error("Failed to load trailer", e);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [activeSlug, settings.performanceMode]);

  const handleDesktopHeroChange = (idx: number) => {
    if (idx < 0) idx = featuredMovies.length - 1;
    if (idx >= featuredMovies.length) idx = 0;
    setDesktopHeroIndex(idx);
    setActiveSlug(featuredMovies[idx].slug);
  };

  return (
    <div className="bg-gradient-to-b from-[#0a0a0a] via-[#0f0f0f] to-[#0a0a0a] min-h-screen flex flex-col">
      <Navigation showTopNav={true} />

      {playlistMovie && (
        <AddToPlaylistModal
          movie={playlistMovie}
          onClose={() => setPlaylistMovie(null)}
        />
      )}

      {showPreferenceModal && (
        <GenrePreferencesModal
          onClose={() => setShowPreferenceModal(false)}
          onUpdate={refreshRecommendations}
        />
      )}

      {itemToRemove && (
        <ConfirmModal
          title="Remove from History?"
          message={`Are you sure you want to remove "${itemToRemove.movie.name}" from your "Continue Watching" list? This cannot be undone.`}
          confirmLabel="Remove"
          isDestructive={true}
          onConfirm={confirmRemove}
          onCancel={() => setItemToRemove(null)}
        />
      )}

      <div className="flex-1 pb-24 md:pb-0 animate-fade-in">
        {/* --- HERO SECTION --- */}
        <div className="relative w-full group/hero">

          {/* MOBILE HERO (Refined Proportion) */}
          <div className="md:hidden pt-2 pb-4">
            {loadingHero ? (
              <div className="w-[92%] mx-auto h-[50vh] bg-surface/50 rounded-2xl animate-pulse" />
            ) : (
              <div
                ref={scrollRef}
                className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory w-full no-scrollbar scroll-touch px-4 gap-3"
              >
                {featuredMovies.map((movie) => {
                  const isActive = activeSlug === movie.slug;
                  const isPlaying = isActive && showTrailer && trailerId && settings.performanceMode === 'beauty';

                  return (
                    <div
                      key={movie._id}
                      ref={(el) => { if (el) cardRefs.current.set(movie.slug, el); }}
                      data-slug={movie.slug}
                      className="min-w-[88vw] h-[52vh] relative snap-center rounded-2xl overflow-hidden shadow-2xl bg-surface border border-primary/10 shrink-0 group"
                    >
                      <div className={`absolute inset-0 transition-opacity duration-700 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}>
                        <img
                          src={getImageUrl(movie.poster_url)}
                          alt={movie.name}
                          className="w-full h-full object-cover"
                        />
                        {/* Shimmer overlay on hover */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </div>
                      {isPlaying && (
                        <div className="absolute inset-0 z-0 bg-black animate-in fade-in duration-1000 overflow-hidden rounded-2xl">
                          <div className="w-[300%] h-[140%] -ml-[100%] -mt-[20%] pointer-events-none">
                            <iframe
                              src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerId}&modestbranding=1&playsinline=1&iv_load_policy=3`}
                              className="w-full h-full opacity-80"
                              title="Trailer"
                              allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                            />
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent pointer-events-none z-10" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 flex flex-col items-start z-20">
                        <h1 className="text-xl font-bold text-white mb-3 leading-tight line-clamp-2 drop-shadow-lg">{movie.name}</h1>
                        <div className="flex items-center gap-2 w-full">
                          <Link to={`/movie/${movie.slug}`} className="flex-1 bg-gradient-to-r from-primary to-primary-light text-black font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all hover:scale-[1.02]">
                            <Play size={16} fill="currentColor" /> {t('hero_play')}
                          </Link>
                          <button onClick={() => setPlaylistMovie(movie)} className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/10 hover:bg-white/20 hover:border-primary/30 transition-all"><Plus size={20} /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* DESKTOP HERO (Keep full width) */}
          <div className="hidden md:block w-full h-[85vh] relative overflow-hidden bg-surface">
            {loadingHero ? (
              <div className="w-full h-full bg-surface/20 animate-pulse" />
            ) : (
              <>
                {featuredMovies.map((movie, index) => {
                  const isActive = index === desktopHeroIndex;
                  const isPlaying = isActive && showTrailer && trailerId && settings.performanceMode === 'beauty';

                  return (
                    <div
                      key={movie._id}
                      className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                    >
                      <div className={`absolute inset-0 transition-opacity duration-1000 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}>
                        <img
                          src={getImageUrl(movie.thumb_url)}
                          alt={movie.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {isPlaying && (
                        <div className="absolute inset-0 bg-black animate-in fade-in duration-1000">
                          <div className="w-full h-[150%] -mt-[12%] pointer-events-none">
                            <iframe
                              src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerId}&modestbranding=1&playsinline=1&iv_load_policy=3`}
                              className="w-full h-full opacity-70"
                              title="Trailer"
                              allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                            />
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />

                      <div className="absolute inset-0 flex items-center px-12 z-20 pointer-events-none">
                        <div className={`max-w-2xl space-y-6 transition-all duration-700 delay-300 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                          <div className="flex items-center gap-3">
                            <span className="bg-gradient-to-r from-primary to-primary-light text-black text-xs font-bold px-4 py-1.5 rounded-lg uppercase tracking-wider shadow-lg shadow-primary/30">
                              Featured
                            </span>
                            <span className="text-gray-300 font-medium">{movie.year}</span>
                            {isPlaying && (
                              <button onClick={(e) => e.preventDefault()} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors pointer-events-auto backdrop-blur-sm border border-white/10" onMouseDown={() => setIsMuted(!isMuted)}>
                                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                              </button>
                            )}
                          </div>

                          <h1 className="text-6xl font-black text-white leading-tight drop-shadow-2xl">{movie.name}</h1>
                          <p className="text-2xl text-gray-300 font-light tracking-wide">{movie.origin_name}</p>

                          <div className="flex items-center gap-4 pt-4 pointer-events-auto">
                            <Link to={`/movie/${movie.slug}`} className="bg-gradient-to-r from-primary via-primary to-primary-light text-black px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:from-primary-light hover:to-primary transition-all hover:scale-105 shadow-2xl shadow-primary/40 hover:shadow-primary/60">
                              <Play size={24} fill="currentColor" /> {t('hero_play')}
                            </Link>
                            <button onClick={() => setPlaylistMovie(movie)} className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-white/20 transition-all border border-white/20 hover:border-primary/30 shadow-lg">
                              <Plus size={24} /> My List
                            </button>
                            <Link to={`/movie/${movie.slug}`} className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-white/20 transition-all border border-white/20 hover:border-primary/30 shadow-lg">
                              <Info size={24} /> More Info
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <button onClick={() => handleDesktopHeroChange(desktopHeroIndex - 1)} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/30 backdrop-blur-sm text-white opacity-0 group-hover/hero:opacity-100 transition-all hover:bg-primary hover:text-black hover:scale-110 z-30 border border-white/10">
                  <ChevronLeft size={32} />
                </button>
                <button onClick={() => handleDesktopHeroChange(desktopHeroIndex + 1)} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/30 backdrop-blur-sm text-white opacity-0 group-hover/hero:opacity-100 transition-all hover:bg-primary hover:text-black hover:scale-110 z-30 border border-white/10">
                  <ChevronRight size={32} />
                </button>

                <div className="absolute bottom-10 right-12 flex gap-3 z-30">
                  {featuredMovies.map((_, idx) => (
                    <button key={idx} onClick={() => handleDesktopHeroChange(idx)} className={`h-1.5 rounded-full transition-all duration-300 ${idx === desktopHeroIndex ? 'w-8 bg-gradient-to-r from-primary to-primary-light shadow-lg shadow-primary/50' : 'w-2 bg-white/30 hover:bg-white/60'}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* --- MAIN CONTENT (FULL WIDTH) --- */}
        <div className="w-full space-y-6 md:space-y-16 mt-4 md:-mt-24 relative z-20 px-4 md:px-8 lg:px-12 pb-12">

          {/* Categories Pills */}
          <section>
            <div className="flex flex-nowrap overflow-x-auto gap-2.5 pb-2 no-scrollbar scroll-touch">
              {CATEGORIES.slice(0, 15).map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="whitespace-nowrap bg-surface-light/60 backdrop-blur-md border border-white/10 text-gray-300 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold hover:bg-gradient-to-r hover:from-primary hover:to-primary-light hover:text-black hover:border-primary transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-primary/20 hover:scale-105"
                >
                  {cat.name}
                </Link>
              ))}
              <Link to="/profile" className="whitespace-nowrap bg-white/5 border border-white/10 text-white px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold hover:bg-white/10 transition-all">More...</Link>
            </div>
          </section>

          {history.length > 0 && (
            <section>
              <h2 className="text-lg md:text-2xl font-bold text-white mb-4 md:mb-6 flex items-center gap-2 border-l-4 border-primary pl-3">
                {t('home_continue_watching')}
              </h2>
              <div className="flex flex-nowrap overflow-x-auto pb-4 no-scrollbar scroll-touch gap-3">
                {history.map((item) => (
                  <ContinueWatchingCard
                    key={item.movie._id}
                    item={item}
                    onRemove={handleRemoveFromHistory}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Personalized Recommendations */}
          {forYouMovies.length > 0 && (
            <MovieRow
              title="For You"
              movies={forYouMovies}
              subtitle={forYouSubtitle}
              headerAction={
                <button
                  onClick={() => setShowPreferenceModal(true)}
                  className="ml-2 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-primary transition-colors"
                  title="Edit Interests"
                >
                  <Edit2 size={16} />
                </button>
              }
            />
          )}

          {historyRecommendation && (
            <MovieRow
              title={historyRecommendation.title}
              fetcher={() => movieService.getMoviesByCategory(historyRecommendation.slug)}
              linkTo={`/category/${historyRecommendation.slug}`}
            />
          )}

          <MovieRow
            title={t('home_top_trending')}
            fetcher={() => movieService.getFeaturedMovies()}
            isRanked={true}
          />

          {/* New Sections */}
          <MovieRow
            title={t('cat_kdrama')}
            fetcher={() => movieService.getMoviesByCountry('han-quoc')}
            linkTo="/category/han-quoc"
          />

          <MovieRow
            title={t('cat_movies')}
            fetcher={() => movieService.getMoviesByCategory('phim-le')}
            linkTo="/category/phim-le"
          />

          <MovieRow
            title={t('cat_anime')}
            fetcher={() => movieService.getMoviesByCategory('hoat-hinh')}
            linkTo="/category/hoat-hinh"
          />

          {/* Existing Sections */}
          <MovieRow
            title={t('cat_chinese')}
            fetcher={() => movieService.getMoviesByCountry('trung-quoc')}
            linkTo="/category/trung-quoc"
          />

          <MovieRow
            title={t('cat_action')}
            fetcher={() => movieService.getMoviesByCategory('hanh-dong')}
            linkTo="/category/hanh-dong"
          />

          <MovieRow
            title={t('cat_horror')}
            fetcher={() => movieService.getMoviesByCategory('kinh-di')}
            linkTo="/category/kinh-di"
          />

          <MovieRow
            title={t('cat_romantic')}
            fetcher={() => movieService.getMoviesByCategory('tinh-cam')}
            linkTo="/category/tinh-cam"
          />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Home;