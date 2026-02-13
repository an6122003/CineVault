import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, Clock, Film, List, Settings as SettingsIcon, Plus, ChevronLeft, Trash2, Cloud, RefreshCw, AlertCircle, Heart, Key } from 'lucide-react';
import { storageService, UserProfile, UserPreferences } from '../services/storageService';
import { t } from '../services/i18n';
import { movieService, getImageUrl, CATEGORIES } from '../services/movieService';
import { WatchHistoryItem, MovieBase, Playlist } from '../types';
import Navigation from '../components/Navigation';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import MovieCard from '../components/MovieCard';
import MovieRow from '../components/MovieRow';
import Footer from '../components/Footer';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [watchList, setWatchList] = useState<MovieBase[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({ likedGenres: [] });
  
  const [activeTab, setActiveTab] = useState<'list' | 'playlists' | 'interests'>('list');
  const [suggestionConfig, setSuggestionConfig] = useState<{title: string, fetcher: any} | null>(null);

  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [viewingPlaylist, setViewingPlaylist] = useState<Playlist | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const currentUser = storageService.getUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    
    const hist = storageService.getRecentHistory();
    setHistory(hist);
    setWatchList(storageService.getWatchList());
    setPlaylists(storageService.getPlaylists());
    setPreferences(storageService.getPreferences());

    if (hist.length > 0) {
       const lastMovieSlug = hist[0].movie.slug;
       movieService.getMovieDetail(lastMovieSlug).then(detail => {
          if (detail.movie.category && detail.movie.category.length > 0) {
             const cat = detail.movie.category[0];
             setSuggestionConfig({
                title: `Because you watched ${hist[0].movie.name}`,
                fetcher: () => movieService.getMoviesByCategory(cat.slug)
             });
          }
       }).catch(console.error);
    } else {
       setSuggestionConfig({
         title: t('detail_more_like_this'),
         fetcher: () => movieService.getFeaturedMovies()
       });
    }

  }, [navigate, location]);

  const handleLogout = () => {
    storageService.logout();
    navigate('/login');
  };

  const handleManualSync = async () => {
    if (user?.isGuest) return;
    setIsSyncing(true);
    await storageService.syncPush();
    await storageService.syncPull();
    
    // Refresh local state
    setHistory(storageService.getRecentHistory());
    setWatchList(storageService.getWatchList());
    setPlaylists(storageService.getPlaylists());
    setPreferences(storageService.getPreferences());
    
    setTimeout(() => setIsSyncing(false), 1000);
  };

  const handleToggleGenre = (slug: string) => {
    const newPrefs = storageService.toggleGenrePreference(slug);
    setPreferences(newPrefs);
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
       storageService.createPlaylist(newPlaylistName);
       setPlaylists(storageService.getPlaylists());
       setNewPlaylistName('');
       setShowCreatePlaylist(false);
    }
  };

  const handleDeletePlaylist = (id: string) => {
    storageService.deletePlaylist(id);
    setPlaylists(storageService.getPlaylists());
    if (viewingPlaylist && viewingPlaylist.id === id) {
      setViewingPlaylist(null);
    }
  };

  const handleRemoveFromPlaylist = (playlistId: string, movieSlug: string) => {
    storageService.removeFromPlaylist(playlistId, movieSlug);
    setPlaylists(storageService.getPlaylists());
    if (viewingPlaylist) {
       const updated = storageService.getPlaylists().find(p => p.id === viewingPlaylist.id);
       setViewingPlaylist(updated || null);
    }
  };

  if (!user) return null;

  // Single Playlist View
  if (viewingPlaylist) {
    return (
      <div className="bg-background min-h-screen flex flex-col">
         <Navigation showTopNav={false} />
         <div className="flex-1 pb-24 animate-fade-in">
            <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 py-4 border-b border-white/5 md:pt-24">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setViewingPlaylist(null)} className="text-white hover:text-primary transition-colors">
                        <ChevronLeft size={24} />
                      </button>
                      <h1 className="text-xl md:text-3xl font-bold text-white">{viewingPlaylist.name}</h1>
                    </div>
                    <button onClick={() => handleDeletePlaylist(viewingPlaylist.id)} className="text-red-500 p-2 hover:bg-white/10 rounded-full">
                      <Trash2 size={20} />
                    </button>
                </div>
            </div>
            <div className="p-6 max-w-7xl mx-auto">
              {viewingPlaylist.movies.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {viewingPlaylist.movies.map(movie => (
                    <div key={movie._id} className="relative group w-full">
                        <MovieCard movie={movie} />
                        <button onClick={(e) => { e.preventDefault(); handleRemoveFromPlaylist(viewingPlaylist.id, movie.slug); }} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:scale-110">
                          <Trash2 size={12} />
                        </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 mt-20"><Film size={40} className="mx-auto mb-4 opacity-50" /><p>{t('profile_empty_playlist')}</p></div>
              )}
            </div>
         </div>
         <Footer />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <Navigation showTopNav={false} />
      
      <div className="flex-1 pb-24 pt-0 md:pt-24 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          
          {/* Mobile Header */}
          <div className="md:hidden bg-surface pb-8 pt-12 px-6 rounded-b-[40px] shadow-xl border-b border-white/5 relative overflow-hidden -mx-4 mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 rounded-full border-4 border-[#121212] shadow-2xl mb-4 overflow-hidden">
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-1">{user.name}</h1>
              {user.email && <p className="text-gray-400 text-xs mb-1">{user.email}</p>}
              
              {user.isGuest ? (
                <p className="text-yellow-500 text-xs flex items-center gap-1 mb-6 bg-yellow-500/10 px-3 py-1 rounded-full">
                    <AlertCircle size={10} /> Local Account (Guest)
                </p>
              ) : (
                <p className="text-green-500 text-xs flex items-center gap-1 mb-6 bg-green-500/10 px-3 py-1 rounded-full">
                    <Cloud size={10} /> Cloud Sync Active
                </p>
              )}
              
              <div className="flex gap-4 w-full justify-center">
                  <div className="bg-[#121212]/50 backdrop-blur-md px-6 py-3 rounded-2xl flex flex-col items-center min-w-[100px]">
                      <span className="text-primary font-bold text-xl">{history.length}</span>
                      <span className="text-gray-500 text-[10px] uppercase tracking-wider font-semibold">{t('profile_watched')}</span>
                  </div>
                  <div className="bg-[#121212]/50 backdrop-blur-md px-6 py-3 rounded-2xl flex flex-col items-center min-w-[100px]">
                      <span className="text-white font-bold text-xl">{watchList.length}</span>
                      <span className="text-gray-500 text-[10px] uppercase tracking-wider font-semibold">{t('profile_mylist')}</span>
                  </div>
                </div>
                
                <button onClick={handleLogout} className="absolute top-6 right-0 p-2 text-gray-400 hover:text-white bg-white/5 rounded-full" title="Logout"><LogOut size={20} /></button>
                <div className="absolute top-6 left-0 flex gap-2">
                    <button onClick={() => navigate('/settings')} className="p-2 text-gray-400 hover:text-white bg-white/5 rounded-full" title="Settings"><SettingsIcon size={20} /></button>
                    {!user.isGuest && (
                      <button onClick={() => navigate('/update-password')} className="p-2 text-gray-400 hover:text-white bg-white/5 rounded-full" title="Change Password"><Key size={20} /></button>
                    )}
                </div>
            </div>
          </div>

          {/* Desktop Header */}
          <div className="hidden md:flex items-center justify-between mb-12 p-8 bg-surface/50 rounded-3xl border border-white/5">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-full border-4 border-surface shadow-2xl overflow-hidden">
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white mb-1">{user.name}</h1>
                  {user.email && <p className="text-gray-400">{user.email}</p>}
                  
                  {user.isGuest ? (
                     <p className="text-yellow-500 text-xs flex items-center gap-1 mt-2"><AlertCircle size={12} /> Local Account (Guest)</p>
                  ) : (
                     <p className="text-green-500 text-xs flex items-center gap-1 mt-2"><Cloud size={12} /> Cloud Sync Active</p>
                  )}
                </div>
            </div>
            
            <div className="flex items-center gap-8">
                <div className="flex gap-6 text-center">
                  <div>
                      <span className="block text-2xl font-bold text-primary">{history.length}</span>
                      <span className="text-xs text-gray-500 uppercase tracking-wider">{t('profile_watched')}</span>
                  </div>
                  <div>
                      <span className="block text-2xl font-bold text-white">{watchList.length}</span>
                      <span className="text-xs text-gray-500 uppercase tracking-wider">{t('profile_mylist')}</span>
                  </div>
                </div>
                <div className="h-10 w-px bg-white/10" />
                <div className="flex gap-3">
                  {!user.isGuest && (
                    <>
                        <button onClick={handleManualSync} className={`p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors ${isSyncing ? 'animate-spin' : ''}`} title="Sync Now">
                            <RefreshCw size={20} />
                        </button>
                        <button onClick={() => navigate('/update-password')} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors" title="Change Password">
                            <Key size={20} />
                        </button>
                    </>
                  )}
                  <button onClick={() => navigate('/settings')} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors" title="Settings">
                      <SettingsIcon size={20} />
                  </button>
                  <button onClick={handleLogout} className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-colors" title="Logout">
                      <LogOut size={20} />
                  </button>
                </div>
            </div>
          </div>

          {/* Content (Tabs) */}
          <div className="space-y-12">
            {/* Continue Watching */}
            {history.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4 text-white">
                  <Clock size={18} className="text-primary" />
                  <h2 className="font-bold text-lg md:text-xl">{t('profile_resume')}</h2>
                </div>
                <div className="flex overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 gap-4">
                  {history.map((item) => (
                    <ContinueWatchingCard key={item.movie._id} item={item} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-2 overflow-x-auto no-scrollbar">
                <div className="flex gap-6 min-w-max">
                    <button onClick={() => setActiveTab('list')} className={`text-lg md:text-xl font-bold transition-colors ${activeTab === 'list' ? 'text-white' : 'text-gray-500 hover:text-white'}`}>{t('profile_mylist')}</button>
                    <button onClick={() => setActiveTab('playlists')} className={`text-lg md:text-xl font-bold transition-colors ${activeTab === 'playlists' ? 'text-white' : 'text-gray-500 hover:text-white'}`}>{t('profile_playlists')}</button>
                    <button onClick={() => setActiveTab('interests')} className={`text-lg md:text-xl font-bold transition-colors ${activeTab === 'interests' ? 'text-white' : 'text-gray-500 hover:text-white'}`}>Interests</button>
                </div>
                {/* Mobile Sync Button */}
                {!user.isGuest && (
                    <button onClick={handleManualSync} className={`md:hidden p-2 text-white shrink-0 ${isSyncing ? 'animate-spin' : ''}`}><RefreshCw size={18} /></button>
                )}
              </div>
              
              {activeTab === 'list' && (
                <div className="min-h-[200px]">
                  {watchList.length > 0 ? (
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {watchList.map(movie => (
                        <div key={movie._id} className="relative group w-full">
                          <MovieCard movie={movie} />
                          <button onClick={(e) => { e.preventDefault(); storageService.toggleWatchList(movie); setWatchList(storageService.getWatchList()); }} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:scale-110">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl bg-surface/50"><Film size={48} className="mb-4 opacity-50" /><p className="text-lg">{t('profile_empty_list')}</p></div>
                  )}
                </div>
              )}

              {activeTab === 'playlists' && (
                <div className="space-y-6">
                    {showCreatePlaylist ? (
                      <form onSubmit={handleCreatePlaylist} className="bg-surface p-6 rounded-2xl border border-white/10 max-w-md mx-auto">
                          <h3 className="text-white font-bold mb-4">Create New Playlist</h3>
                          <input autoFocus type="text" placeholder="Playlist Name" value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} className="w-full bg-black/30 text-white px-4 py-3 rounded-lg outline-none border border-white/10 focus:border-primary mb-4" />
                          <div className="flex gap-3">
                            <button type="submit" disabled={!newPlaylistName.trim()} className="flex-1 bg-primary text-black font-bold py-3 rounded-lg hover:bg-yellow-400">Create</button>
                            <button type="button" onClick={() => setShowCreatePlaylist(false)} className="px-6 py-3 bg-white/5 text-white rounded-lg hover:bg-white/10">Cancel</button>
                          </div>
                      </form>
                    ) : (
                      <button onClick={() => setShowCreatePlaylist(true)} className="w-full flex items-center justify-center gap-2 p-6 bg-surface rounded-2xl border-2 border-dashed border-white/10 text-gray-400 hover:text-white hover:border-primary/50 transition-all group">
                        <Plus size={24} className="group-hover:text-primary transition-colors" /><span className="font-semibold text-lg">{t('profile_create_playlist')}</span>
                      </button>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {playlists.map(playlist => (
                          <div key={playlist.id} onClick={() => setViewingPlaylist(playlist)} className="aspect-video bg-gradient-to-br from-surface to-black border border-white/5 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer shadow-lg">
                            <div className="flex justify-between items-start"><div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary transition-colors"><List size={18} className="text-gray-400 group-hover:text-black transition-colors" /></div></div>
                            <div className="relative z-10"><h3 className="font-bold text-white text-lg truncate">{playlist.name}</h3><p className="text-sm text-gray-500">{playlist.movies.length} movies</p></div>
                            {playlist.movies.length > 0 && (<img src={getImageUrl(playlist.movies[0].poster_url)} alt="preview" className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity" />)}
                          </div>
                      ))}
                    </div>
                </div>
              )}

              {activeTab === 'interests' && (
                <div className="bg-surface/30 rounded-2xl p-6 border border-white/5">
                    <h3 className="text-lg font-bold text-white mb-2">Personalize Your Feed</h3>
                    <p className="text-sm text-gray-400 mb-6">Select genres you like to get better recommendations on the home page.</p>
                    
                    <div className="flex flex-wrap gap-3">
                        {CATEGORIES.map(cat => {
                           const isSelected = preferences.likedGenres.includes(cat.slug);
                           return (
                             <button
                               key={cat.slug}
                               onClick={() => handleToggleGenre(cat.slug)}
                               className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-300 flex items-center gap-2 ${isSelected ? 'bg-primary text-black border-primary' : 'bg-surface text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'}`}
                             >
                               {isSelected && <Heart size={14} fill="black" />}
                               {cat.name}
                             </button>
                           );
                        })}
                    </div>
                </div>
              )}
            </section>

            {suggestionConfig && (
              <div className="-mx-4 md:mx-0"><MovieRow title={suggestionConfig.title} fetcher={suggestionConfig.fetcher} /></div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;