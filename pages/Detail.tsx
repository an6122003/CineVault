import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Share2, Heart, Download, Play, Pause, Volume2, VolumeX, ListPlus, Clock, Users, Star, Flag, MessageSquare, ThumbsUp, Send } from 'lucide-react';
import { movieService, getImageUrl } from '../services/movieService';
import { storageService } from '../services/storageService';
import { t } from '../services/i18n';
import { MovieDetail, ServerData, MovieBase, CastMember } from '../types';
import VideoPlayer from '../components/VideoPlayer';
import MovieCard from '../components/MovieCard';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { SkeletonDetail, SkeletonRow } from '../components/Skeleton';
import BackButton from '../components/BackButton';
import SEO from '../components/SEO';

// Helper to extract YouTube ID
const getYoutubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const Detail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [movie, setMovie] = useState<MovieDetail | null>(null);
    const [episodes, setEpisodes] = useState<ServerData[]>([]);
    const [recommendations, setRecommendations] = useState<MovieBase[]>([]);
    const [cast, setCast] = useState<CastMember[]>([]); // Rich cast data
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'episodes' | 'recs' | 'cast'>('episodes');
    const [isFavorite, setIsFavorite] = useState(false);

    // Trailer State
    const [showTrailer, setShowTrailer] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [trailerId, setTrailerId] = useState<string | null>(null);

    // Player State
    const [selectedEpisode, setSelectedEpisode] = useState<{ data: any, start: number } | null>(null);
    const [selectedServerIndex, setSelectedServerIndex] = useState(0);
    const [playerMode, setPlayerMode] = useState<'mobile' | 'desktop' | null>(null);

    // Playlist Modal
    const [showPlaylistModal, setShowPlaylistModal] = useState(false);

    // Desktop Detection
    const [isDesktop, setIsDesktop] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(min-width: 1024px) and (hover: hover)').matches;
    });

    const settings = storageService.getSettings();
    const currentEpisodes = episodes[selectedServerIndex]?.server_data || [];

    useEffect(() => {
        const media = window.matchMedia('(min-width: 1024px) and (hover: hover)');
        const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, []);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!slug) return;
            setLoading(true);
            setMovie(null);
            setRecommendations([]);
            setCast([]);
            setTrailerId(null);
            setShowTrailer(false);
            try {
                const data = await movieService.getMovieDetail(slug);
                if (data.status) {
                    setMovie(data.movie);
                    setEpisodes(data.episodes);
                    setSelectedServerIndex(0);
                    setIsFavorite(storageService.isInWatchList(data.movie.slug));

                    const tId = getYoutubeId(data.movie.trailer_url);
                    if (tId) setTrailerId(tId);

                    if (data.movie.category && data.movie.category.length > 0) {
                        const recData = await movieService.getMoviesByCategory(data.movie.category[0].slug, 1, 12);
                        if (recData.data?.items) {
                            setRecommendations(recData.data.items.filter(m => m.slug !== slug));
                        }
                    }

                    const peopleResp = await movieService.getMoviePeople(slug);
                    if (peopleResp.success && peopleResp.data?.peoples) {
                        setCast(peopleResp.data.peoples);
                    }
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [slug]);

    // Handle Timestamped Link (e.g. ?t=120&ep=tap-1)
    useEffect(() => {
        if (!movie || episodes.length === 0 || selectedEpisode) return;

        const timeParam = searchParams.get('t');
        const episodeParam = searchParams.get('ep');

        if (timeParam || episodeParam) {
            let targetEp = currentEpisodes[0];

            if (episodeParam) {
                const found = currentEpisodes.find(e => e.slug === episodeParam);
                if (found) targetEp = found;
            }

            const startTime = timeParam ? parseInt(timeParam) : 0;

            // Set mode and trigger player
            setPlayerMode(isDesktop ? 'desktop' : 'mobile');
            setSelectedEpisode({ data: targetEp, start: startTime });
        }
    }, [movie, episodes, searchParams, isDesktop, selectedEpisode]);

    useEffect(() => {
        if (!trailerId || settings.performanceMode === 'light') return;
        const timer = setTimeout(() => setShowTrailer(true), 10000);
        return () => clearTimeout(timer);
    }, [trailerId, settings.performanceMode]);

    const handleToggleFavorite = () => {
        if (!movie) return;
        const newState = storageService.toggleWatchList(movie);
        setIsFavorite(newState);
    };

    const [toast, setToast] = useState<string | null>(null);

    const handleShare = async () => {
        const url = window.location.href;
        const title = movie?.name || 'CineVault';
        const text = `Watch ${title} on CineVault`;

        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch (err) {
                console.error('Share failed:', err);
            }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                setToast("Link copied to clipboard!");
                setTimeout(() => setToast(null), 2000);
            } catch (err) {
                console.error('Clipboard failed:', err);
            }
        }
    };

    const handleDownload = () => {
        alert("Download feature is available in the installed app version. Please install the app first.");
    };

    const handleClosePlayer = () => {
        setSelectedEpisode(null);
        setPlayerMode(null);
    };

    const handleServerChange = (idx: number) => {
        const oldEp = selectedEpisode?.data;
        setSelectedServerIndex(idx);

        if (oldEp && episodes[idx]) {
            const newServerEpisodes = episodes[idx].server_data;
            const sameEp = newServerEpisodes.find(e => e.name === oldEp.name) || newServerEpisodes[0];
            if (sameEp) {
                setSelectedEpisode(prev => prev ? { ...prev, data: sameEp } : null);
            }
        }
    };

    if (loading) {
        return <SkeletonDetail />;
    }

    if (!movie) return <div className="text-white text-center pt-20">Movie not found</div>;

    const seoTitle = `${movie.name} - ${movie.origin_name}`;
    const seoDesc = movie.content ? movie.content.replace(/<[^>]*>?/gm, '').substring(0, 160) : `Xem phim ${movie.name} vietsub thuyết minh chất lượng cao tại CineVault.`;
    const seoKeywords = `${movie.name}, ${movie.origin_name}, phim ${movie.name}, cinevault, xem phim ${movie.name}`;
    const seoImage = getImageUrl(movie.thumb_url || movie.poster_url);

    const movieSchema = {
        "@context": "https://schema.org",
        "@type": movie.type === 'single' ? "Movie" : "TVSeries",
        "name": movie.name,
        "alternateName": movie.origin_name,
        "image": seoImage,
        "description": seoDesc,
        "dateCreated": movie.year,
        "director": movie.director?.map(d => ({ "@type": "Person", "name": d })),
        "actor": movie.actor?.map(a => ({ "@type": "Person", "name": a }))
    };


    const history = storageService.getWatchProgress(movie.slug);
    const lastEpisodeSlug = history?.episode?.slug;

    const handleEpisodeClick = (ep: any) => {
        const startTime = (history && history.episode.slug === ep.slug) ? history.timestamp : 0;
        setPlayerMode(isDesktop ? 'desktop' : 'mobile');
        setSelectedEpisode({ data: ep, start: startTime });
    };

    const handlePlayMain = () => {
        setPlayerMode(isDesktop ? 'desktop' : 'mobile');
        if (history) {
            const ep = currentEpisodes.find(e => e.slug === history.episode.slug);
            if (ep) {
                setSelectedEpisode({ data: ep, start: history.timestamp });
            } else if (currentEpisodes.length > 0) {
                setSelectedEpisode({ data: currentEpisodes[0], start: 0 });
            }
        } else if (currentEpisodes.length > 0) {
            setSelectedEpisode({ data: currentEpisodes[0], start: 0 });
        }
    };

    const voteAverage = movie.tmdb?.vote_average ? Number(movie.tmdb.vote_average).toFixed(1) : null;
    const richActors = cast.filter(p => p.known_for_department === 'Acting');
    const richDirectors = cast.filter(p => p.known_for_department === 'Directing');

    const hasDub = episodes.some(s => s.server_name.toLowerCase().includes('thuyết minh'));

    if (selectedEpisode && playerMode === 'desktop') {
        const currentEpNumber = selectedEpisode.data.name.match(/\d+/)?.[0] || selectedEpisode.data.name;

        return (
            <div className="bg-[#0f0f0f] min-h-screen flex flex-col font-sans">
                <SEO title={seoTitle} description={seoDesc} keywords={seoKeywords} image={seoImage} type="video.movie" schema={movieSchema} />
                <Navigation showTopNav={true} />
                {showPlaylistModal && movie && (
                    <AddToPlaylistModal movie={movie} onClose={() => setShowPlaylistModal(false)} />
                )}
                <div className="flex-1 max-w-[1920px] mx-auto w-full p-4 md:p-8 pt-32 md:pt-36 gap-8 grid grid-cols-1 xl:grid-cols-4 animate-fade-in">
                    <div className="xl:col-span-3 space-y-6">
                        <div className="w-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/5 relative z-20 aspect-video ring-1 ring-white/10">
                            <VideoPlayer
                                movie={movie}
                                episode={selectedEpisode.data}
                                episodeList={currentEpisodes}
                                initialTime={selectedEpisode.start}
                                onClose={handleClosePlayer}
                                onEpisodeChange={(newEp) => setSelectedEpisode({ data: newEp, start: 0 })}
                                isInline={true}
                            />
                        </div>
                        <div className="bg-background rounded-2xl border border-white/5 shadow-lg overflow-hidden">
                            <div className="p-6 md:p-8 flex gap-6 md:gap-8 border-b border-white/5 bg-[#161616]">
                                <div className="shrink-0 hidden md:block">
                                    <div className="w-32 lg:w-40 aspect-[2/3] rounded-2xl overflow-hidden shadow-xl border border-white/10">
                                        <img src={getImageUrl(movie.poster_url)} alt={movie.name} className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                        <div className="space-y-2">
                                            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">{movie.name}</h1>
                                            <h2 className="text-lg font-bold text-primary">{movie.origin_name}</h2>
                                            <div className="flex items-center gap-3 text-sm font-bold text-gray-400 mt-2">
                                                <span className="bg-[#262626] text-gray-200 px-2.5 py-1 rounded">{movie.year}</span>
                                                <span className="opacity-50">•</span>
                                                <span>{t('detail_episodes')} {currentEpNumber}</span>
                                                <span className="opacity-50">•</span>
                                                <span>{movie.time}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <button onClick={handleToggleFavorite} className="flex items-center gap-2 bg-[#262626] hover:bg-[#333] px-5 py-3 rounded-2xl text-white font-bold transition-colors border border-white/5">
                                                <Heart size={18} fill={isFavorite ? "#fff" : "none"} className={isFavorite ? "text-red-500" : ""} />
                                                {isFavorite ? t('detail_saved') : t('detail_save')}
                                            </button>
                                            <button onClick={() => setShowPlaylistModal(true)} className="flex items-center gap-2 bg-[#262626] hover:bg-[#333] px-5 py-3 rounded-2xl text-white font-bold transition-colors border border-white/5">
                                                <ListPlus size={18} /> {t('detail_playlist_add')}
                                            </button>
                                            <button onClick={handleShare} className="flex items-center gap-2 bg-[#262626] hover:bg-[#333] px-5 py-3 rounded-2xl text-white font-bold transition-colors border border-white/5">
                                                <Share2 size={18} />
                                                {t('detail_share')}
                                            </button>
                                            <button className="bg-[#262626] hover:bg-[#333] p-3 rounded-2xl text-white transition-colors border border-white/5">
                                                <Flag size={18} />
                                            </button>
                                        </div>
                                    </div >
                                    <div className="hidden md:flex flex-wrap gap-2 mt-4">
                                        {movie.category?.map(c => (
                                            <span key={c.id} className="text-xs font-bold text-gray-400 bg-black/30 border border-white/5 px-2 py-1 rounded">{c.name}</span>
                                        ))}
                                    </div>
                                </div >
                            </div >
                            <div className="p-6 md:p-8 bg-background">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter">{t('detail_episodes')}</h3>
                                        <span className="bg-[#262626] text-gray-400 px-2 py-0.5 rounded-xl text-xs font-bold">{currentEpisodes.length}</span>
                                    </div>
                                    {episodes.length > 1 && (
                                        <div className="flex flex-wrap gap-2">
                                            {episodes.map((server, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleServerChange(idx)}
                                                    className={`px-3 py-1.5 rounded-2xl text-xs font-black transition-all border ${selectedServerIndex === idx ? 'bg-primary border-primary text-black' : 'bg-[#1a1a1a] border-white/5 text-gray-400 hover:text-white'
                                                        }`}
                                                >
                                                    {server.server_name.replace('#', '')}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-14 gap-2 mb-8">
                                    {currentEpisodes.map((ep, idx) => {
                                        const isActive = selectedEpisode?.data.slug === ep.slug;
                                        const epNum = ep.name.match(/\d+/)?.[0] || (idx + 1).toString().padStart(2, '0');
                                        return (
                                            <button key={idx} onClick={() => handleEpisodeClick(ep)} className={`h-10 rounded-2xl font-bold text-sm transition-all border ${isActive ? 'bg-primary text-black border-primary shadow-[0_0_10px_rgba(243,211,96,0.3)] scale-105 z-10' : 'bg-[#1a1a1a] text-gray-400 border-white/5 hover:bg-[#262626] hover:text-white'}`}>
                                                {epNum}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="border-t border-white/5 pt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                                    <div className="md:col-span-2 space-y-6">
                                        <div>
                                            <h3 className="text-white font-bold text-lg mb-3">{t('detail_storyline')}</h3>
                                            <div className="text-gray-400 leading-relaxed text-sm md:text-base space-y-4" dangerouslySetInnerHTML={{ __html: movie.content.replace(/<img[^>]*>/g, "") }}></div>
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-lg mb-4">{t('detail_cast')}</h3>
                                            <div className="flex flex-wrap gap-3">
                                                {(richActors.length > 0 ? richActors.slice(0, 8) : movie.actor).map((person: any, i: number) => {
                                                    const name = typeof person === 'string' ? person : person.name;
                                                    return (
                                                        <Link key={i} to={`/actor/${encodeURIComponent(name)}`} className="flex items-center gap-2 bg-[#1a1a1a] border border-white/5 rounded-full px-1.5 py-1.5 pr-4 hover:bg-[#262626] transition-colors group">
                                                            <div className="w-8 h-8 rounded-full overflow-hidden bg-black">
                                                                {typeof person !== 'string' && person.profile_path ? (
                                                                    <img src={`https://image.tmdb.org/t/p/w200${person.profile_path}`} className="w-full h-full object-cover" alt={name} />
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500 font-bold">{name.charAt(0)}</div>
                                                                )}
                                                            </div>
                                                            <span className="text-xs font-bold text-gray-300 group-hover:text-white">{name}</span>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-gray-500 text-xs font-black uppercase tracking-widest mb-3">{t('detail_details')}</h4>
                                            <div className="bg-[#1a1a1a] rounded-xl border border-white/5 p-4 space-y-3">
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-500">{t('detail_status')}</span>
                                                    <span className="text-white font-medium">{movie.status}</span>
                                                </div>
                                                <div className="h-px bg-white/5" />
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-500">{t('detail_quality')}</span>
                                                    <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-xl text-xs font-bold">{movie.quality}</span>
                                                </div>
                                                <div className="h-px bg-white/5" />
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-500">{t('detail_country')}</span>
                                                    <span className="text-white text-right font-medium truncate ml-4">{movie.country?.map(c => c.name).join(', ')}</span>
                                                </div>
                                                <div className="h-px bg-white/5" />
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-500">{t('detail_director')}</span>
                                                    <span className="text-white text-right font-medium truncate ml-4">{movie.director?.join(', ')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div >
                        <div className="bg-background rounded-2xl p-6 border border-white/5">
                            <div className="flex items-center gap-3 mb-6">
                                <MessageSquare size={20} className="text-primary" />
                                <h3 className="text-xl font-bold text-white">Comments</h3>
                                <span className="bg-white/10 text-xs font-bold px-2 py-1 rounded-xl text-gray-300">124</span>
                            </div>
                            <div className="flex gap-4 mb-8">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-yellow-600 flex items-center justify-center text-black font-black text-xl shrink-0 shadow-lg">U</div>
                                <div className="flex-1 relative">
                                    <input type="text" placeholder="Add a comment..." className="w-full bg-[#1a1a1a] border border-white/10 rounded-2xl py-3 px-5 text-white focus:border-primary/50 outline-none transition-colors h-12" />
                                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-primary hover:text-white transition-colors p-1"><Send size={18} /></button>
                                </div>
                            </div>
                            <div className="space-y-6 pl-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex gap-4 group">
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-700 shrink-0 border border-white/10">
                                            <img src={`https://ui-avatars.com/api/?name=User+${i}&background=random&color=fff`} alt="User" className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-white text-sm">MovieFan_{i}</span>
                                                <span className="text-xs text-gray-500">2 days ago</span>
                                            </div>
                                            <p className="text-gray-300 text-sm leading-relaxed">This episode was absolutely mind-blowing!</p>
                                            <div className="flex items-center gap-4 mt-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                                <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-primary transition-colors"><ThumbsUp size={14} /> 24</button>
                                                <button className="text-xs font-bold text-gray-400 hover:text-white transition-colors">Reply</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div >
                    <div className="xl:col-span-1 space-y-6">
                        <div className="bg-background rounded-2xl p-5 border border-white/5 sticky top-36">
                            <h3 className="text-lg font-bold text-white mb-5 border-l-4 border-primary pl-3 flex items-center justify-between">
                                <span>{t('detail_more_like_this')}</span>
                                <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-xl uppercase tracking-wider">For You</span>
                            </h3>
                            <div className="flex flex-col gap-4">
                                {recommendations.slice(0, 8).map(rec => (
                                    <Link to={`/movie/${rec.slug}`} key={rec._id} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex gap-3 group hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors">
                                        <div className="w-24 aspect-[2/3] rounded-2xl overflow-hidden shrink-0 relative shadow-lg">
                                            <img src={getImageUrl(rec.poster_url)} alt={rec.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            <div className="absolute top-1 left-1 flex flex-col gap-1 pointer-events-none">
                                                <div className="bg-black/80 text-primary text-[8px] font-black px-1.5 py-0.5 rounded-xl backdrop-blur-sm shadow-md uppercase">
                                                    {rec.quality || 'HD'}
                                                </div>
                                                {(rec.lang?.toLowerCase().includes('thuyết minh') || rec.lang?.toLowerCase().includes('dub')) && (
                                                    <div className="bg-[#E50914] text-white text-[7px] font-black px-1 py-0.5 rounded-xl shadow-md uppercase border border-white/10">
                                                        TM
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col justify-center py-1">
                                            <h4 className="font-bold text-white text-sm leading-snug mb-1 group-hover:text-primary transition-colors line-clamp-2">{rec.name}</h4>
                                            <p className="text-xs text-gray-500 mb-2 font-medium">{rec.year}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div >
                <Footer />
            </div >
        );
    }

    const renderHeroSection = () => {
        return (
            <div className="relative w-full h-[40vh] md:h-[65vh] lg:h-[75vh] overflow-hidden">
                <div className={`absolute inset-0 transition-opacity duration-1000 ${showTrailer && trailerId ? 'opacity-0' : 'opacity-100'}`}>
                    <img src={getImageUrl(movie.thumb_url)} alt={movie.name} className="w-full h-full object-cover" />
                </div>
                {showTrailer && trailerId && settings.performanceMode === 'beauty' && (
                    <div className="absolute inset-0 bg-black animate-in fade-in duration-1000">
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/30 to-transparent hidden md:block" />
                <div className="absolute top-0 left-0 right-0 px-4 pb-4 flex justify-between items-center z-20 pt-[calc(env(safe-area-inset-top)+0.5rem)] md:pt-24 md:px-8">
                    <BackButton />
                    <div className="flex gap-2.5">
                        <button onClick={handleToggleFavorite} className={`w-9 h-9 md:w-12 md:h-12 rounded-full backdrop-blur-md flex items-center justify-center transition-colors hover:bg-white/20 ${isFavorite ? 'bg-primary text-black' : 'bg-black/30 text-white'}`}>
                            <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                        </button>
                        <button onClick={() => setShowPlaylistModal(true)} className="w-9 h-9 md:w-12 md:h-12 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20">
                            <ListPlus size={18} />
                        </button>
                        <button onClick={handleShare} className="w-9 h-9 md:w-12 md:h-12 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20">
                            <Share2 size={18} className="md:w-6 md:h-6" />
                        </button>
                    </div>
                </div>
                {showTrailer && trailerId && settings.performanceMode === 'beauty' && (
                    <button onClick={() => setIsMuted(!isMuted)} className="hidden md:flex absolute bottom-8 right-8 w-12 h-12 rounded-full bg-black/20 backdrop-blur-md items-center justify-center text-white hover:bg-white/20 z-30">
                        {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <SEO title={seoTitle} description={seoDesc} keywords={seoKeywords} image={seoImage} type="video.movie" schema={movieSchema} />
            <Navigation showTopNav={false} />
            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-primary text-black px-6 py-3 rounded-xl font-bold shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {toast}
                </div>
            )}

            {
                showPlaylistModal && movie && (
                    <AddToPlaylistModal movie={movie} onClose={() => setShowPlaylistModal(false)} />
                )
            }
            {
                selectedEpisode && playerMode === 'mobile' && (
                    <VideoPlayer
                        movie={movie}
                        episode={selectedEpisode.data}
                        episodeList={currentEpisodes}
                        initialTime={selectedEpisode.start}
                        onClose={handleClosePlayer}
                        onEpisodeChange={(newEp) => setSelectedEpisode({ data: newEp, start: 0 })}
                    />
                )
            }
            <div className="pb-24 animate-fade-in flex-1">
                <div className="relative w-full">
                    {renderHeroSection()}
                    <div className={`w-full px-4 md:px-8 lg:px-12 relative z-20 pb-20 ${selectedEpisode && playerMode === 'desktop' ? 'mt-8' : '-mt-16 md:-mt-48'}`}>
                        <div className="flex flex-col md:flex-row gap-6 md:gap-12">
                            <div className="hidden md:block w-64 lg:w-72 shrink-0">
                                <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative group">
                                    <img src={getImageUrl(movie.poster_url)} alt={movie.name} className="w-full h-full object-cover" />

                                    {/* Poster Badges */}
                                    <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none">
                                        <div className="bg-primary text-black text-[10px] md:text-xs font-black px-2.5 py-1 rounded-xl shadow-lg uppercase backdrop-blur-sm">
                                            {movie.quality || 'HD'}
                                        </div>
                                        {hasDub && (
                                            <div className="bg-[#E50914] text-white text-[10px] md:text-xs font-black px-2.5 py-1 rounded-xl shadow-lg uppercase backdrop-blur-sm border border-white/10">
                                                Thuyết Minh
                                            </div>
                                        )}
                                    </div>

                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <button onClick={handlePlayMain} className="bg-primary text-black rounded-full p-4 hover:scale-110 transition-transform">
                                            <Play size={32} fill="black" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1">
                                <h1 className="text-2xl md:text-5xl font-black text-white mb-1.5 leading-tight drop-shadow-lg">{movie.name}</h1>
                                <h2 className="text-sm md:text-xl text-gray-400 font-medium mb-5">{movie.origin_name}</h2>
                                <div className="flex flex-wrap items-center gap-2.5 mb-5">
                                    {voteAverage && Number(voteAverage) > 0 && (
                                        <span className="bg-black/40 border border-[#F5C518]/50 text-[#F5C518] text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 backdrop-blur-md">
                                            <Star size={12} fill="currentColor" /> {voteAverage}
                                        </span>
                                    )}
                                    <span className="bg-surface border border-white/10 text-white text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-xl backdrop-blur-md">{movie.year}</span>
                                    <span className="bg-primary text-black text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-xl">{movie.quality}</span>
                                    <span className="bg-primary/20 border border-primary/20 text-primary text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-xl uppercase backdrop-blur-md">{movie.lang}</span>
                                    {movie.time && <span className="text-gray-400 text-[11px] md:text-sm flex items-center gap-1 ml-1"><Clock size={14} /> {movie.time}</span>}
                                </div>
                                <div className="flex flex-col gap-3 mb-8">
                                    <div className="flex gap-3">
                                        <button onClick={handlePlayMain} className="flex-1 md:flex-none md:w-64 bg-primary text-black font-bold py-3 md:py-4 rounded-xl hover:bg-yellow-400 transition-transform active:scale-95 flex items-center justify-center gap-2.5 shadow-lg shadow-primary/20">
                                            {selectedEpisode && playerMode === 'desktop' ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" />}
                                            <span className="text-base md:text-lg font-black">{selectedEpisode && playerMode === 'desktop' ? "Playing Now" : history ? `Resume E${history.episode.slug.split('-').pop()}` : t('hero_play')}</span>
                                        </button>
                                        <button onClick={handleDownload} className="hidden md:flex flex-1 md:flex-none md:w-48 bg-white/10 backdrop-blur-md text-white font-semibold py-4 rounded-xl items-center justify-center gap-3 hover:bg-white/20 transition-transform active:scale-95 border border-white/10">
                                            <Download size={24} /> <span className="text-lg">{t('detail_download')}</span>
                                        </button>
                                    </div>
                                    <div className="hidden md:flex items-center gap-4">
                                        <button onClick={handleToggleFavorite} className={`px-4 py-3 rounded-xl border flex items-center gap-2 font-medium transition-colors ${isFavorite ? 'bg-primary/10 border-primary text-primary' : 'bg-transparent border-white/20 text-white hover:bg-white/10'}`}>
                                            <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} /> {isFavorite ? t('detail_saved') : t('detail_save')}
                                        </button>
                                        <button onClick={() => setShowPlaylistModal(true)} className="px-4 py-3 rounded-xl border border-white/20 text-white flex items-center gap-2 font-medium hover:bg-white/10 transition-colors">
                                            <ListPlus size={20} /> Playlist
                                        </button>
                                    </div>
                                    <button onClick={handleDownload} className="md:hidden flex-1 bg-surface border border-white/10 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm">
                                        <Download size={18} /> {t('detail_download')}
                                    </button>
                                </div>
                                <div className="mb-8">
                                    <h3 className="text-white font-bold text-base md:text-lg mb-2">{t('detail_storyline')}</h3>
                                    <p className="text-gray-400 leading-relaxed text-sm md:text-lg line-clamp-4 md:line-clamp-none">{movie.content.replace(/<[^>]*>?/gm, '')}</p>
                                </div>
                                <div className="border-b border-white/10 mb-5">
                                    <div className="flex gap-6 overflow-x-auto no-scrollbar mask-gradient-r">
                                        <button onClick={() => setActiveTab('episodes')} className={`pb-2.5 text-base md:text-lg font-bold transition-colors relative whitespace-nowrap ${activeTab === 'episodes' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}>
                                            {t('detail_episodes')}
                                            {activeTab === 'episodes' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full" />}
                                        </button>
                                        <button onClick={() => setActiveTab('cast')} className={`pb-2.5 text-base md:text-lg font-bold transition-colors relative whitespace-nowrap ${activeTab === 'cast' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}>
                                            Cast & Crew
                                            {activeTab === 'cast' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full" />}
                                        </button>
                                        <button onClick={() => setActiveTab('recs')} className={`pb-2.5 text-base md:text-lg font-bold transition-colors relative whitespace-nowrap ${activeTab === 'recs' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}>
                                            {t('detail_more_like_this')}
                                            {activeTab === 'recs' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="min-h-[150px]">
                                    {activeTab === 'episodes' && (
                                        <div className="space-y-6">
                                            {episodes.length > 1 && (
                                                <div className="flex flex-wrap gap-2 mb-6">
                                                    {episodes.map((server, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => handleServerChange(idx)}
                                                            className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all border ${selectedServerIndex === idx ? 'bg-primary border-primary text-black shadow-lg shadow-primary/20' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                                                                }`}
                                                        >
                                                            {server.server_name.replace('#', '')}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2 animate-in fade-in slide-in-from-bottom-2">
                                                {currentEpisodes.map((ep, idx) => {
                                                    const isWatched = lastEpisodeSlug === ep.slug;
                                                    const isPlaying = selectedEpisode?.data.slug === ep.slug;
                                                    return (
                                                        <button key={idx} onClick={() => handleEpisodeClick(ep)} className={`border rounded-2xl py-2.5 px-1.5 text-center transition-all relative overflow-hidden group ${isPlaying ? 'bg-primary border-primary text-black' : isWatched ? 'bg-primary/20 border-primary text-primary' : 'bg-surface hover:bg-white/10 border-white/5 text-gray-400 hover:text-white'}`}>
                                                            <span className="text-xs md:text-sm font-black">{ep.name}</span>
                                                            {isWatched && !isPlaying && <div className="absolute bottom-0 left-0 h-0.5 bg-primary w-full" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                    {activeTab === 'cast' && (
                                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                            {richActors.length > 0 ? (
                                                <div>
                                                    <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2"><div className="w-1 h-5 bg-primary rounded-full" /> {t('detail_cast')}</h3>
                                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                                        {richActors.map((actor, i) => (
                                                            <Link to={`/actor/${encodeURIComponent(actor.name)}`} state={{ actor }} key={i} className="flex flex-col gap-3 p-3 bg-surface rounded-2xl border border-white/5 hover:border-primary/30 transition-all hover:bg-white/5 group">
                                                                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-black/20 shadow-lg border border-white/5 relative">
                                                                    {actor.profile_path ? <img src={`https://image.tmdb.org/t/p/w200${actor.profile_path}`} alt={actor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" /> : <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(actor.name)}&background=random&size=200`} alt={actor.name} className="w-full h-full object-cover" />}
                                                                </div>
                                                                <div className="text-center">
                                                                    <h4 className="text-sm font-bold text-white leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-1">{actor.name}</h4>
                                                                    <p className="text-xs text-gray-400 font-medium line-clamp-1">{actor.character}</p>
                                                                </div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : (
                                                movie.actor && movie.actor.length > 0 && movie.actor[0] !== '' && (
                                                    <div>
                                                        <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2"><div className="w-1 h-5 bg-primary rounded-full" /> {t('detail_cast')}</h3>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                                            {movie.actor.map((a, i) => (
                                                                <Link to={`/actor/${encodeURIComponent(a)}`} key={i} className="flex flex-col items-center text-center gap-3 p-4 bg-surface rounded-2xl border border-white/5 hover:border-primary/30 transition-all hover:bg-white/5 group">
                                                                    <div className="w-20 h-20 rounded-full overflow-hidden shadow-lg border-2 border-white/5 group-hover:border-primary/50 transition-colors">
                                                                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(a)}&background=random&size=256`} alt={a} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                                    </div>
                                                                    <span className="text-xs md:text-sm font-bold text-white leading-tight line-clamp-2 group-hover:text-primary transition-colors">{a}</span>
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                    {activeTab === 'recs' && (
                                        <div className="animate-in fade-in slide-in-from-bottom-2">
                                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                                {recommendations.map(m => <MovieCard key={m._id} movie={m} />)}
                                            </div>
                                            {recommendations.length === 0 && <div className="text-gray-500 text-center py-10">No recommendations available.</div>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        </div >
    );
};

export default Detail;