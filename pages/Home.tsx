import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Info, Plus, Volume2, VolumeX, ChevronLeft, ChevronRight, Edit2, X, Bell } from 'lucide-react';
import { movieService, getImageUrl, CATEGORIES } from '../services/movieService';
import { storageService } from '../services/storageService';
import { t } from '../services/i18n';
import { supabase } from '../services/supabaseClient';
import { MovieBase, WatchHistoryItem } from '../types';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import Navigation from '../components/Navigation';
import MovieRow from '../components/MovieRow';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import ConfirmModal from '../components/ConfirmModal';
import Footer from '../components/Footer';
import { SkeletonHero, SkeletonRow } from '../components/Skeleton';
import TasteProfileModal from '../components/TasteProfileModal';
import MarkdownRenderer from '../components/MarkdownRenderer';
import AnnouncementModal from '../components/AnnouncementModal';
import SEO from '../components/SEO';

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
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem('hasCompletedOnboarding') !== 'true';
  });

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

  // Announcement Pop-up Logic
  const [activeAnnouncement, setActiveAnnouncement] = useState<any>(null);

  const checkAnnouncements = async () => {
    try {
      const { data } = await supabase.from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        const seenIds = JSON.parse(localStorage.getItem('seenAnnouncements') || '[]');
        // Fallback to legacy lastSeenAnnouncementId
        const legacyId = localStorage.getItem('lastSeenAnnouncementId');
        if (legacyId && !seenIds.includes(legacyId)) seenIds.push(legacyId);

        if (!seenIds.includes(data.id)) {
          setActiveAnnouncement(data);
        }
      }
    } catch (e) {
      // no announcement or error, ignore
    }
  };

  const closeAnnouncement = () => {
    if (activeAnnouncement) {
      const seenIds = JSON.parse(localStorage.getItem('seenAnnouncements') || '[]');
      if (!seenIds.includes(activeAnnouncement.id)) {
        seenIds.push(activeAnnouncement.id);
        localStorage.setItem('seenAnnouncements', JSON.stringify(seenIds));
      }
      localStorage.setItem('lastSeenAnnouncementId', activeAnnouncement.id);
      setActiveAnnouncement(null);
    }
  };

  const refreshRecommendations = async () => {
    const hist = storageService.getRecentHistory();
    const prefs = storageService.getPreferences();

    // 1. Calculate "For You" (Mixed from User Preferences)
    if (prefs.likedGenres.length > 0) {
      const shuffledGenres = [...prefs.likedGenres].sort(() => 0.5 - Math.random());
      const selectedGenres = shuffledGenres.slice(0, 3);
      const genreNames = selectedGenres.map(slug => CATEGORIES.find(c => c.slug === slug)?.name).filter(Boolean);
      setForYouSubtitle(`Based on ${genreNames.join(', ')}`);

      try {
        const promises = selectedGenres.map(slug => movieService.getMoviesByCategory(slug, 1, 12));
        const results = await Promise.all(promises);
        let mixed: MovieBase[] = [];
        results.forEach(res => {
          if (res.data?.items) mixed.push(...res.data.items);
        });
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

    // 2. Calculate "Because you watched"
    if (hist.length > 0) {
      let chosenRec: { title: string, slug: string } | null = null;
      const ignoredSlugs = ['phim-le', 'phim-bo', 'phim-moi', 'hoat-hinh', 'tv-shows', 'sap-chieu'];
      const recentItems = hist.slice(0, 3);

      for (const item of recentItems) {
        let candidateCat: { slug: string, name: string } | undefined;
        if (item.categories && item.categories.length > 0) {
          candidateCat = item.categories.find(c => !ignoredSlugs.includes(c.slug));
        }
        if (!candidateCat && item.categories?.some(c => c.slug === 'hoat-hinh')) {
          candidateCat = { slug: 'hoat-hinh', name: 'Hoạt Hình' };
        }
        if (candidateCat) {
          chosenRec = {
            title: `Because you watched "${item.movie.name}"`,
            slug: candidateCat.slug
          };
          break;
        }
      }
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
      refreshRecommendations();
    }
  };

  const fetchHeroData = async () => {
    try {
      setLoadingHero(true);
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

  useEffect(() => {
    setHistory(storageService.getRecentHistory());
    refreshRecommendations();
    fetchHeroData();
    checkAnnouncements();
  }, [location.pathname]);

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
      { root: scrollRef.current, threshold: 0.6 }
    );
    cardRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loadingHero, featuredMovies]);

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
    let newIdx = idx;
    if (newIdx < 0) newIdx = featuredMovies.length - 1;
    if (newIdx >= featuredMovies.length) newIdx = 0;
    setDesktopHeroIndex(newIdx);
    setActiveSlug(featuredMovies[newIdx].slug);
  };

  const activeMovie = featuredMovies.find(m => m.slug === activeSlug);

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "CineVault",
    "url": "https://cinevault.online/",
    "description": "CineVault - Xem phim chất lượng cao với giao diện CineVault đặc trưng. Thưởng thức kho phim khổng lồ, đa dạng thể loại."
  };

  return (
    <div className="bg-background min-h-screen flex flex-col relative overflow-hidden">
      <SEO
        title={t('nav_home')}
        description="CineVault - A Modern Web Application Showcase. Demonstrating advanced React patterns, custom UI frameworks, and seamless UX."
        schema={websiteSchema}
      />
      {/* Cinematic Dynamic Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 blur-[100px] transition-all duration-1000 scale-110"
          style={{
            backgroundImage: activeMovie ? `url(${getImageUrl(activeMovie.poster_url || activeMovie.thumb_url)})` : 'none'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/50 via-[#0F172A]/80 to-[#0F172A]" />
      </div>

      {showOnboarding && (
        <TasteProfileModal
          onComplete={() => {
            setShowOnboarding(false);
            refreshRecommendations();
          }}
        />
      )}

      <Navigation />

      {playlistMovie && (
        <AddToPlaylistModal
          movie={playlistMovie}
          onClose={() => setPlaylistMovie(null)}
        />
      )}



      {itemToRemove && (
        <ConfirmModal
          title="Remove from History?"
          message={`Are you sure you want to remove "${itemToRemove.movie.name}" from your continue watching list?`}
          onConfirm={confirmRemove}
          onCancel={() => setItemToRemove(null)}
          confirmLabel="Remove"
          isDestructive={true}
        />
      )}

      <main className="flex-1 relative z-10 animate-fade-in">
        <div className="relative w-full group/hero">
          {/* MOBILE HERO */}
          <div className="md:hidden pt-[calc(env(safe-area-inset-top)+64px)] pb-4">
            {loadingHero ? (
              <div className="w-[92%] mx-auto aspect-[2/3] bg-white/5 rounded-2xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
              </div>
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
                      className="min-w-[88vw] aspect-[2/3.5] relative snap-center rounded-2xl overflow-hidden bg-surface border border-white/5 shrink-0"
                    >
                      <div className={`absolute inset-0 transition-opacity duration-700 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}>
                        <img
                          src={getImageUrl(movie.poster_url)}
                          alt={movie.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {isPlaying && (
                        <div className="absolute inset-0 bg-black animate-in fade-in duration-1000 overflow-hidden">
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350%] h-[105%] pointer-events-none">
                            <iframe
                              src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerId}&modestbranding=1&playsinline=1&iv_load_policy=3`}
                              className="w-full h-full scale-110 opacity-80"
                              title="Trailer"
                              allow="autoplay; encrypted-media;"
                            />
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none z-10" />
                      <div className="absolute bottom-0 left-0 right-0 p-6 z-20">
                        <h1 className="text-2xl font-black text-white mb-4 leading-tight">{movie.name}</h1>
                        <div className="flex items-center gap-3">
                          <Link to={`/movie/${movie.slug}`} className="flex-1 bg-primary text-black font-black py-3 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary/20">
                            <Play size={18} fill="currentColor" /> {t('hero_play')}
                          </Link>
                          <button onClick={() => setPlaylistMovie(movie)} className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/10"><Plus size={24} /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* DESKTOP HERO */}
          <div className="hidden md:block w-full h-[85vh] relative overflow-hidden bg-surface">
            {loadingHero ? (
              <SkeletonHero />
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
                              allow="autoplay; encrypted-media;"
                            />
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

                      <div className="absolute inset-0 flex items-center px-12 md:px-20 z-20 pointer-events-none">
                        <div className={`max-w-2xl space-y-6 transition-all duration-700 delay-300 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                          <div className="flex items-center gap-3">
                            <span className="bg-primary text-black text-[10px] font-black px-3 py-1 rounded-xl uppercase tracking-wider">FEATURED</span>
                            <span className="text-gray-400 font-bold">{movie.year}</span>
                            {isPlaying && (
                              <button onClick={(e) => { e.preventDefault(); setIsMuted(!isMuted); }} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors pointer-events-auto backdrop-blur-md border border-white/10">
                                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                              </button>
                            )}
                          </div>
                          <h1 className="text-6xl md:text-7xl font-black text-white leading-tight drop-shadow-2xl">{movie.name}</h1>
                          <p className="text-xl text-gray-300 font-medium tracking-wide line-clamp-3 opacity-80">{movie.origin_name}</p>
                          <div className="flex items-center gap-4 pt-4 pointer-events-auto">
                            <Link to={`/movie/${movie.slug}`} className="bg-primary text-black px-8 py-4 rounded-xl font-black text-lg flex items-center gap-3 hover:scale-105 transition-all shadow-xl shadow-primary/20">
                              <Play size={24} fill="currentColor" /> {t('hero_play')}
                            </Link>
                            <button onClick={() => setPlaylistMovie(movie)} className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-black text-lg flex items-center gap-3 hover:bg-white/20 transition-all border border-white/10">
                              <Plus size={24} /> My List
                            </button>
                            <Link to={`/movie/${movie.slug}`} className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-black text-lg flex items-center gap-3 hover:bg-white/20 transition-all border border-white/10">
                              <Info size={24} /> More Info
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <button onClick={() => handleDesktopHeroChange(desktopHeroIndex - 1)} className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-primary hover:text-black transition-all z-30 border border-white/10 shadow-xl">
                  <ChevronLeft size={32} />
                </button>
                <button onClick={() => handleDesktopHeroChange(desktopHeroIndex + 1)} className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-primary hover:text-black transition-all z-30 border border-white/10 shadow-xl">
                  <ChevronRight size={32} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* --- MAIN CONTENT --- */}
        <div className="w-full space-y-8 md:space-y-16 mt-4 md:-mt-24 relative z-20 px-4 md:px-12 pb-20">
          {loadingHero ? (
            <>
              <SkeletonRow title={false} />
              <SkeletonRow />
              <SkeletonRow />
            </>
          ) : (
            <>
              {/* Category Pills */}
              <section>
                <div className="flex flex-nowrap overflow-x-auto gap-3 pb-2 no-scrollbar scroll-touch">
                  {CATEGORIES.slice(0, 15).map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/category/${cat.slug}`}
                      onFocus={(e) => {
                        e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                      }}
                      className="whitespace-nowrap bg-white/5 backdrop-blur-md border border-white/10 text-gray-300 px-6 py-3 rounded-2xl text-xs md:text-sm font-black hover:bg-primary hover:text-black hover:border-primary transition-all duration-300 shadow-lg active:scale-95"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </section>

              {history.length > 0 && (
                <section>
                  <h2 className="text-xl md:text-2xl font-black text-white mb-6 flex items-center gap-2 border-l-4 border-primary pl-4 uppercase tracking-tight">
                    {t('home_continue_watching')}
                  </h2>
                  <div className="flex flex-nowrap overflow-x-auto pb-4 no-scrollbar scroll-touch gap-4">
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

              {/* Personalized Rows */}
              {forYouMovies.length > 0 && (
                <MovieRow
                  title="For You"
                  movies={forYouMovies}
                  subtitle={forYouSubtitle}
                  headerAction={
                    <div className="flex items-center gap-2">
                      <span className="bg-primary/20 text-primary text-[10px] font-black px-2 py-0.5 rounded-xl border border-primary/20">AI PICK</span>
                      <button onClick={() => setShowOnboarding(true)} className="p-1.5 rounded-2xl bg-white/5 hover:bg-white/10 text-primary"><Edit2 size={16} /></button>
                    </div>
                  }
                />
              )}

              {historyRecommendation && (
                <MovieRow
                  title={historyRecommendation.title}
                  fetcher={() => movieService.getMoviesByCategory(historyRecommendation.slug, 1, 15)}
                  subtitle="Based on your recent activity"
                />
              )}

              <MovieRow title={t('home_top_trending')} fetcher={movieService.getFeaturedMovies} isRanked={true} />
              <MovieRow title={t('cat_kdrama')} fetcher={() => movieService.getMoviesByCountry('han-quoc')} linkTo="/category/han-quoc" />
              <MovieRow title={t('cat_movies')} fetcher={() => movieService.getMoviesByCategory('phim-le', 1, 15)} linkTo="/category/phim-le" />
              <MovieRow title={t('cat_anime')} fetcher={() => movieService.getMoviesByCategory('hoat-hinh', 1, 15)} linkTo="/category/hoat-hinh" />
              <MovieRow title={t('cat_horror')} fetcher={() => movieService.getMoviesByCategory('kinh-di', 1, 15)} linkTo="/category/kinh-di" />
            </>
          )}
        </div>
      </main>

      <Footer />

      {itemToRemove && (
        <ConfirmModal
          title={t('modal_remove_history')}
          message={t('modal_remove_history_desc')}
          onConfirm={confirmRemove}
          onCancel={() => setItemToRemove(null)}
          confirmLabel={t('btn_remove')}
          cancelLabel={t('btn_cancel')}
          isDestructive={true}
        />
      )}

      {/* Global Announcement Popup */}
      {activeAnnouncement && (
        <AnnouncementModal announcement={activeAnnouncement} onClose={closeAnnouncement} />
      )}
    </div>
  );
};

export default Home;