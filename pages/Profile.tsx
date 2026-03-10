import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogOut, Clock, Film, List, Settings as SettingsIcon, Plus, ChevronLeft, Info, ChevronRight, Activity, Trash2, Cloud, RefreshCw, AlertCircle, Heart, Key, Download, Bookmark, History, Star, HelpCircle, Bell, User, CheckCircle2, X, MessageSquare } from 'lucide-react';
import { storageService, UserProfile, UserPreferences } from '../services/storageService';
import { t } from '../services/i18n';
import { movieService, getImageUrl, CATEGORIES } from '../services/movieService';
import { WatchHistoryItem, MovieBase, Playlist } from '../types';
import Navigation from '../components/Navigation';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import MovieCard from '../components/MovieCard';
import ConfirmModal from '../components/ConfirmModal';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { SkeletonProfile } from '../components/Skeleton';
import TasteProfileModal from '../components/TasteProfileModal';
import FeedbackModal from '../components/FeedbackModal';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { supabase } from '../services/supabaseClient';
import SEO from '../components/SEO';

// Sub-view type for the menu
type SubView = null | 'watchlist' | 'history' | 'downloads' | 'notifications' | 'help' | 'playlists' | 'playlist-detail';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [watchList, setWatchList] = useState<MovieBase[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({ likedGenres: [] });
  const [recommendedMovies, setRecommendedMovies] = useState<MovieBase[]>([]);
  const [subView, setSubView] = useState<SubView>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [loading, setLoading] = useState(true);

  // History Removal
  const [itemToRemove, setItemToRemove] = useState<WatchHistoryItem | null>(null);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    const currentUser = storageService.getUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadData();
    setLoading(false);

    // Auto-open tab from route state (e.g. from Notifications bell clicked)
    if (location.state?.subView) {
      setSubView(location.state.subView);
    }
  }, [navigate, location]);

  useEffect(() => {
    if (subView === 'notifications') {
      supabase.from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
        .then(({ data }) => {
          if (data) setAnnouncements(data);
        });
    }
  }, [subView]);

  const loadData = () => {
    const hist = storageService.getRecentHistory();
    setHistory(hist);
    setWatchList(storageService.getWatchList());
    setPlaylists(storageService.getPlaylists());
    setPreferences(storageService.getPreferences());

    movieService.getFeaturedMovies().then(res => {
      if (res.items) setRecommendedMovies(res.items.slice(0, 10));
    }).catch(console.error);
  };

  const handleLogout = () => {
    storageService.logout();
    navigate('/login');
  };

  const handleManualSync = async () => {
    if (user?.isGuest) return;
    setIsSyncing(true);
    await storageService.syncPush();
    await storageService.syncPull();
    loadData();
    setTimeout(() => setIsSyncing(false), 1000);
  };

  const handleRemoveHistory = (e: React.MouseEvent, item: WatchHistoryItem) => {
    setItemToRemove(item);
  };

  const confirmRemove = () => {
    if (itemToRemove) {
      storageService.removeFromHistory(itemToRemove.movie.slug);
      loadData();
      setItemToRemove(null);
    }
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

  if (loading) return (
    <div className="bg-background min-h-screen">
      <Navigation showTopNav={false} />
      <div className="pt-24">
        <SkeletonProfile />
      </div>
    </div>
  );

  if (!user) return null;

  // ----- SUB VIEWS -----

  // Generic sub-view wrapper with back button
  const SubViewWrapper: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-[#0a0a0a] min-h-screen flex flex-col">
      <Navigation showTopNav={false} />
      <div className="flex-1 pb-24 animate-fade-in">
        <div className="sticky top-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-sm px-4 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)] border-b border-white/5 md:pt-24">
          <div className="max-w-5xl mx-auto flex items-center gap-4">
            <BackButton onClick={() => { setSubView(null); setSelectedPlaylist(null); }} />
            <h1 className="text-xl font-bold text-white">{title}</h1>
          </div>
        </div>
        <div className="p-4 md:p-6 max-w-5xl mx-auto">
          {children}
        </div>
      </div>
      <Footer />
    </div>
  );

  // -- Watchlist sub-view --
  if (subView === 'watchlist') {
    return (
      <SubViewWrapper title="Danh sách của tôi">
        {watchList.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {watchList.map(movie => (
              <div key={movie._id} className="relative group w-full">
                <MovieCard movie={movie} />
                <button onClick={(e) => { e.preventDefault(); storageService.toggleWatchList(movie); setWatchList(storageService.getWatchList()); }} className="absolute top-2 right-2 bg-red-500/90 text-white rounded-full p-1.5 shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Bookmark size={48} />} text="Chưa có phim nào trong danh sách" />
        )}
      </SubViewWrapper>
    );
  }

  // -- History sub-view --
  if (subView === 'history') {
    return (
      <SubViewWrapper title="Lịch sử xem">
        {history.length > 0 ? (
          <div className="space-y-3">
            {history.map((item) => (
              <HistoryListItem
                key={item.movie._id}
                item={item}
                onRemove={handleRemoveHistory}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={<History size={48} />} text="Chưa có lịch sử xem phim" />
        )}
      </SubViewWrapper>
    );
  }

  // -- Downloads sub-view --
  if (subView === 'downloads') {
    return (
      <SubViewWrapper title="Tải xuống">
        <EmptyState icon={<Download size={48} />} text="Tính năng tải xuống sẽ sớm ra mắt" subtitle="Bạn sẽ có thể tải phim để xem offline" />
      </SubViewWrapper>
    );
  }



  // -- Notifications sub-view --
  if (subView === 'notifications') {
    return (
      <SubViewWrapper title="Thông báo">
        {announcements.length > 0 ? (
          <div className="space-y-4">
            {announcements.map((a: any) => (
              <div key={a.id} className="relative w-full rounded-[20px] bg-[#16161c]/95 border border-white/10 shadow-2xl overflow-hidden animate-in fade-in duration-300 transform transition-all group hover:border-[#F0C850]/30 hover:shadow-[#F0C850]/5 hover:-translate-y-1">
                {/* Header background styling from modal */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

                <div className="px-6 sm:px-8 py-6">
                  {/* Meta Tags */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-semibold tracking-widest uppercase text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4EDCD4] animate-pulse" />
                      Hệ thống
                    </div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest bg-black/20 px-2 py-1 rounded-md">
                      {new Date(a.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  {(!a.message || a.message.includes('Sửa lỗi')) ? (
                    <>
                      {/* Gorgeous Update content matches Modal design exactly */}
                      <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F0F0F5] mb-1.5 leading-[1.3]">
                        <span className="inline-block animate-bounce">🚀</span> Cập nhật tính năng & Sửa lỗi
                      </h3>
                      <p className="text-sm font-medium text-[#F0F0F5]/60 mb-1.5">Trải nghiệm mới, mượt mà hơn</p>

                      <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-br from-[#F0C850]/10 to-[#F0C850]/5 border border-[#F0C850]/20 mt-4 mb-7">
                        <span className="text-[10px] font-bold tracking-[1.2px] uppercase text-[#C9A83A]">Phiên bản</span>
                        <span className="text-[18px] font-black text-transparent bg-clip-text bg-gradient-to-br from-[#F0C850] to-[#FFE08A]">v1.2.1</span>
                      </div>

                      <p className="text-sm leading-[1.7] text-[#F0F0F5]/65 mb-5">
                        Lọ Phim vừa tung ra bản cập nhật nhỏ giúp tối ưu quá trình trải nghiệm và cập nhật tin tức của bạn mượt mà hơn:
                      </p>

                      <div className="relative flex justify-center rounded-[14px] border border-white/10 bg-black/50 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)] mb-5 group/image">
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-semibold tracking-[0.8px] uppercase text-white/60 z-10 transition-opacity group-hover/image:opacity-0">
                          Preview
                        </span>
                        <img
                          src={a.image_url || "https://i.ibb.co/prQmtz5w/announcement-preview-v2-1772319575288.png"}
                          alt="Lọ Phim Preview"
                          className="max-w-full max-h-[300px] object-contain block transition-transform duration-500 group-hover/image:scale-[1.02]"
                        />
                      </div>

                      <div className="flex flex-col gap-3 mb-5">
                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                          <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-blue-500/15 to-blue-500/5 border border-blue-500/15">
                            🖼️
                          </div>
                          <div>
                            <h4 className="text-[13.5px] font-bold text-[#F0F0F5] mb-1">Sửa lỗi hình ảnh</h4>
                            <p className="text-[13px] leading-[1.6] text-[#F0F0F5]/65">
                              Các hình ảnh trong thông báo giờ đây sẽ hiển thị trọn vẹn — không còn tình trạng bị cắt xén mất nội dung trên cả trang chủ lẫn trang Thông báo cá nhân.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                          <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-[#4EDCD4]/15 to-[#4EDCD4]/5 border border-[#4EDCD4]/15">
                            ⚡
                          </div>
                          <div>
                            <h4 className="text-[13.5px] font-bold text-[#F0F0F5] mb-1">Đóng nhanh thông báo</h4>
                            <p className="text-[13px] leading-[1.6] text-[#F0F0F5]/65">
                              Giờ đây bạn có thể tắt popup thông báo trang chủ nhanh chóng chỉ bằng cách click / chạm ra phía bên ngoài khung viền.
                            </p>
                          </div>
                        </div>
                      </div>

                      <Link to="/changelog" className="inline-flex items-center gap-2 mb-6 px-4 py-2.5 rounded-lg bg-gradient-to-br from-blue-500/10 to-teal-400/5 border border-blue-500/10 text-blue-400 text-[13px] font-semibold transition-all hover:bg-gradient-to-br hover:from-blue-500/15 hover:to-teal-400/10 hover:border-blue-500/20 hover:-translate-y-px">
                        Xem chi tiết toàn bộ Lịch sử cập nhật
                        <ChevronRight size={14} />
                      </Link>

                      {/* Reload Instructions */}
                      <div className="p-5 rounded-[14px] bg-gradient-to-br from-[#F0C850]/5 to-[#F0C850]/[0.01] border border-[#F0C850]/10">
                        <div className="text-[13px] font-bold text-[#F0C850] mb-3.5 flex items-center gap-2">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="23 4 23 10 17 10" />
                            <path d="M20.49 15a9 9 1 1-2.12-9.36L23 10" />
                          </svg>
                          Cập nhật bằng cách reload trang
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-black/20 border border-white/5">
                            <div className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/5 text-gray-400">
                              <span className="text-[16px] leading-none mb-0.5">📱</span>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold tracking-[0.8px] uppercase text-gray-400 mb-1">Điện thoại</div>
                              <div className="text-[12.5px] leading-[1.55] text-gray-400">
                                Kéo màn hình từ trên xuống ở phần trang chủ
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-black/20 border border-white/5">
                            <div className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/5 text-gray-400">
                              <span className="text-[16px] leading-none mb-0.5">💻</span>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold tracking-[0.8px] uppercase text-gray-400 mb-1">Máy tính</div>
                              <div className="text-[12.5px] leading-[1.55] text-gray-400">
                                Nhấn giữ <span className="inline-block px-1.5 py-px rounded bg-white/10 border border-white/10 text-[11px] font-semibold text-white font-mono">Shift</span> và bấm <span className="inline-block px-1.5 py-px rounded bg-white/10 border border-white/10 text-[11px] font-semibold text-white font-mono">⟳</span> Reload
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Standard Markdown Announcement (for generic posts over time) */}
                      {a.image_url && (
                        <div className="relative flex justify-center rounded-[14px] border border-white/10 bg-black/50 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)] mt-2 mb-4 group/image">
                          <img
                            src={a.image_url}
                            alt="Announcement"
                            className="max-w-full max-h-[350px] object-contain block transition-transform duration-500 group-hover/image:scale-[1.02]"
                          />
                        </div>
                      )}
                      {a.message && (
                        <div className="text-sm leading-[1.7] text-[#F0F0F5]/80">
                          <MarkdownRenderer content={a.message} />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Bell size={48} />} text="Không có thông báo mới" subtitle="Chúng tôi sẽ thông báo khi có phim mới hoặc cập nhật hệ thống" />
        )}
      </SubViewWrapper>
    );
  }

  // -- Help sub-view --
  if (subView === 'help') {
    return (
      <SubViewWrapper title="Trung tâm trợ giúp">
        <div className="space-y-4">
          {[
            { q: 'Làm sao để xem phim?', a: 'Tìm kiếm phim bạn muốn xem, chọn tập và bấm play.' },
            { q: 'Làm sao để lưu phim?', a: 'Bấm nút "Thêm vào danh sách" trên trang chi tiết phim.' },
            { q: 'Phim không load được?', a: 'Thử đổi nguồn phim trong cài đặt hoặc thử lại sau.' },
            { q: 'Làm sao đồng bộ dữ liệu?', a: 'Đăng nhập bằng tài khoản để tự động đồng bộ dữ liệu cloud.' },
            { q: 'Liên hệ hỗ trợ', a: 'Gửi email đến support@lophim.app để được hỗ trợ.' },
          ].map((faq, i) => (
            <details key={i} className="bg-surface-light/40 border border-white/5 rounded-2xl overflow-hidden group">
              <summary className="px-5 py-4 text-white font-medium cursor-pointer list-none flex items-center justify-between hover:bg-white/5 transition-colors">
                {faq.q}
                <ChevronRight size={18} className="text-gray-500 transition-transform group-open:rotate-90" />
              </summary>
              <p className="px-5 pb-4 text-gray-400 text-sm">{faq.a}</p>
            </details>
          ))}
        </div>
      </SubViewWrapper>
    );
  }

  // -- Playlists sub-view --
  if (subView === 'playlists') {
    return (
      <SubViewWrapper title="Playlists">
        <div className="space-y-4">
          {showCreatePlaylist ? (
            <form onSubmit={handleCreatePlaylist} className="bg-surface-light/40 p-5 rounded-2xl border border-white/10">
              <h3 className="text-white font-bold mb-3">Tạo playlist mới</h3>
              <input autoFocus type="text" placeholder="Tên playlist" value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} className="w-full bg-black/30 text-white px-4 py-3 rounded-lg outline-none border border-white/10 focus:border-primary mb-3" />
              <div className="flex gap-3">
                <button type="submit" disabled={!newPlaylistName.trim()} className="flex-1 bg-primary text-black font-bold py-3 rounded-lg hover:bg-yellow-400 disabled:opacity-50">Tạo</button>
                <button type="button" onClick={() => setShowCreatePlaylist(false)} className="px-6 py-3 bg-white/5 text-white rounded-lg hover:bg-white/10">Huỷ</button>
              </div>
            </form>
          ) : (
            <button onClick={() => setShowCreatePlaylist(true)} className="w-full flex items-center justify-center gap-2 p-5 bg-surface-light/40 rounded-2xl border-2 border-dashed border-white/10 text-gray-400 hover:text-white hover:border-primary/50 transition-all">
              <Plus size={24} /><span className="font-semibold">Tạo playlist mới</span>
            </button>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {playlists.map(playlist => (
              <div key={playlist.id} onClick={() => { setSelectedPlaylist(playlist); setSubView('playlist-detail'); }} className="aspect-video bg-gradient-to-br from-surface-light/60 to-black border border-white/5 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer">
                <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary transition-colors">
                  <List size={16} className="text-gray-400 group-hover:text-black transition-colors" />
                </div>
                <div className="relative z-10">
                  <h3 className="font-bold text-white text-sm truncate">{playlist.name}</h3>
                  <p className="text-xs text-gray-500">{playlist.movies.length} phim</p>
                </div>
                {playlist.movies.length > 0 && (<img src={getImageUrl(playlist.movies[0].poster_url)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15 group-hover:opacity-30 transition-opacity" />)}
              </div>
            ))}
          </div>
        </div>
      </SubViewWrapper>
    );
  }

  // -- Playlist detail sub-view --
  if (subView === 'playlist-detail' && selectedPlaylist) {
    const current = playlists.find(p => p.id === selectedPlaylist.id) || selectedPlaylist;
    return (
      <SubViewWrapper title={current.name}>
        <div className="flex justify-end mb-4">
          <button onClick={() => { storageService.deletePlaylist(current.id); setPlaylists(storageService.getPlaylists()); setSubView('playlists'); setSelectedPlaylist(null); }} className="text-red-500 text-sm flex items-center gap-1 hover:text-red-400">
            <Trash2 size={14} /> Xoá playlist
          </button>
        </div>
        {current.movies.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {current.movies.map(movie => (
              <div key={movie._id} className="relative group w-full">
                <MovieCard movie={movie} />
                <button onClick={(e) => { e.preventDefault(); storageService.removeFromPlaylist(current.id, movie.slug); setPlaylists(storageService.getPlaylists()); const updated = storageService.getPlaylists().find(p => p.id === current.id); setSelectedPlaylist(updated || null); }} className="absolute top-2 right-2 bg-red-500/90 text-white rounded-full p-1.5 shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Film size={48} />} text="Playlist trống" />
        )}
      </SubViewWrapper>
    );
  }


  // ----- MAIN PROFILE VIEW -----
  return (
    <div className="bg-[#0a0a0a] min-h-screen flex flex-col">
      <SEO title={`${user.name} - Hồ sơ cá nhân`} description={`Hồ sơ cá nhân và danh sách xem phim của ${user.name} trên Lọ Phim.`} />
      <Navigation showTopNav={false} />

      <div className="flex-1 pb-24 pt-0 md:pt-24 animate-fade-in">
        <div className="max-w-5xl mx-auto px-4 md:px-6">

          {/* ===== MOBILE PROFILE HEADER ===== */}
          <div className="md:hidden relative pt-[calc(env(safe-area-inset-top)+1rem)] pb-6 font-sans">
            {/* Title bar */}
            <div className="flex items-center gap-4 mb-8">
              <BackButton to="/" />
              <h1 className="text-2xl font-bold text-white">Hồ sơ</h1>
              <div className="flex-1" />
              <button onClick={() => navigate('/settings')} className="p-2 text-gray-400 hover:text-primary transition-colors">
                <SettingsIcon size={22} />
              </button>
            </div>

            {/* Avatar with golden ring */}
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                {/* Outer gold ring */}
                <div className="w-[108px] h-[108px] rounded-full p-[3px] bg-gradient-to-br from-primary via-primary-light to-primary-dark shadow-lg shadow-primary/20">
                  <div className="w-full h-full rounded-full p-[3px] bg-[#0a0a0a]">
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>
                {/* Badge */}
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center border-[3px] border-[#0a0a0a]">
                  <CheckCircle2 size={14} className="text-black" />
                </div>
              </div>

              {/* Name & Email */}
              <h2 className="text-xl font-bold text-white mb-0.5">{user.name}</h2>
              {user.email && <p className="text-gray-500 text-xs mb-1">{user.email}</p>}

              {user.isGuest ? (
                <p className="text-yellow-500/80 text-[11px] flex items-center gap-1 mb-5 mt-1">
                  <AlertCircle size={10} /> Tài khoản khách
                </p>
              ) : (
                <p className="text-green-500/80 text-[11px] flex items-center gap-1 mb-5 mt-1">
                  <Cloud size={10} /> Cloud Sync
                </p>
              )}

              {/* Stats row */}
              <div className="flex gap-3 w-full max-w-xs">
                <div className="flex-1 bg-[#1a1a1a] rounded-2xl py-3 flex flex-col items-center border border-white/5">
                  <span className="text-primary font-bold text-lg">{history.length}</span>
                  <span className="text-gray-500 text-[10px] mt-0.5">Lịch sử</span>
                </div>
                <div className="flex-1 bg-[#1a1a1a] rounded-2xl py-3 flex flex-col items-center border border-white/5">
                  <span className="text-white font-bold text-lg">{watchList.length}</span>
                  <span className="text-gray-500 text-[10px] mt-0.5">Danh sách của tôi</span>
                </div>
                <div className="flex-1 bg-[#1a1a1a] rounded-2xl py-3 flex flex-col items-center border border-white/5">
                  <span className="text-white font-bold text-lg">{playlists.length}</span>
                  <span className="text-gray-500 text-[10px] mt-0.5">Tải xuống</span>
                </div>
              </div>
            </div>
          </div>

          {/* ===== DESKTOP PROFILE HEADER ===== */}
          <div className="hidden md:flex items-center gap-4 mb-8">
            <BackButton to="/" />
            <h1 className="text-4xl font-black text-white">{t('nav_profile')}</h1>
          </div>

          <div className="hidden md:flex items-center justify-between mb-10 p-8 bg-[#1a1a1a]/50 rounded-3xl border border-white/5">
            <div className="flex items-center gap-6">
              {/* Avatar with golden ring */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-br from-primary via-primary-light to-primary-dark">
                  <div className="w-full h-full rounded-full p-[3px] bg-[#0a0a0a]">
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-7 h-7 bg-primary rounded-full flex items-center justify-center border-[3px] border-[#0a0a0a]">
                  <CheckCircle2 size={14} className="text-black" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">{user.name}</h1>
                {user.email && <p className="text-gray-400 text-sm">{user.email}</p>}
                {user.isGuest ? (
                  <p className="text-yellow-500 text-xs flex items-center gap-1 mt-2"><AlertCircle size={12} /> Tài khoản khách</p>
                ) : (
                  <p className="text-green-500 text-xs flex items-center gap-1 mt-2"><Cloud size={12} /> Cloud Sync Active</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="flex gap-6 text-center">
                <div><span className="block text-2xl font-bold text-primary">{history.length}</span><span className="text-xs text-gray-500">Lịch sử</span></div>
                <div><span className="block text-2xl font-bold text-white">{watchList.length}</span><span className="text-xs text-gray-500">Danh sách</span></div>
                <div><span className="block text-2xl font-bold text-white">{playlists.length}</span><span className="text-xs text-gray-500">Playlists</span></div>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="flex gap-3">
                {!user.isGuest && (
                  <button onClick={handleManualSync} className={`p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors ${isSyncing ? 'animate-spin' : ''}`} title="Sync"><RefreshCw size={20} /></button>
                )}
                <button onClick={() => navigate('/settings')} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors" title="Settings"><SettingsIcon size={20} /></button>
                <button onClick={handleLogout} className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-colors" title="Logout"><LogOut size={20} /></button>
              </div>
            </div>
          </div>

          {/* ===== RECOMMENDATIONS (Gợi ý) ===== */}
          {recommendedMovies.length > 0 && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-white mb-3">Gợi ý</h2>
              <div className="flex overflow-x-auto gap-3 pb-3 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                {recommendedMovies.slice(0, 8).map(movie => (
                  <div key={movie._id} className="shrink-0 w-[120px] md:w-[150px]">
                    <MovieCard movie={movie} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ===== WATCHLIST PREVIEW (Danh sách của tôi) ===== */}
          {watchList.length > 0 && (
            <section className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white">Danh sách của tôi</h2>
                <button onClick={() => setSubView('watchlist')} className="text-xs text-primary font-semibold">Xem thêm</button>
              </div>
              <div className="flex overflow-x-auto gap-3 pb-3 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                {watchList.slice(0, 8).map(movie => (
                  <div key={movie._id} className="shrink-0 w-[120px] md:w-[150px]">
                    <MovieCard movie={movie} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ===== CONTINUE WATCHING ===== */}
          {history.length > 0 && (
            <section className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white">Tiếp tục xem</h2>
                <button onClick={() => setSubView('history')} className="text-xs text-primary font-semibold">Xem thêm</button>
              </div>
              <div className="flex overflow-x-auto gap-3 pb-3 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                {history.slice(0, 6).map((item) => (
                  <ContinueWatchingCard
                    key={item.movie._id}
                    item={item}
                    onRemove={handleRemoveHistory}
                  />
                ))}
              </div>
            </section>
          )}

          {/* ===== PLAYLISTS PREVIEW ===== */}
          {playlists.length > 0 && (
            <section className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white">Playlists</h2>
                <button onClick={() => setSubView('playlists')} className="text-xs text-primary font-semibold">Xem thêm</button>
              </div>
              <div className="flex overflow-x-auto gap-3 pb-3 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                {playlists.slice(0, 6).map(playlist => (
                  <div key={playlist.id} onClick={() => { setSelectedPlaylist(playlist); setSubView('playlist-detail'); }} className="shrink-0 w-[200px] md:w-[240px] aspect-video bg-gradient-to-br from-[#1a1a1a]/60 to-black border border-white/5 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer">
                    <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary transition-colors">
                      <List size={16} className="text-gray-400 group-hover:text-black transition-colors" />
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-bold text-white text-sm truncate">{playlist.name}</h3>
                      <p className="text-xs text-gray-500">{playlist.movies.length} phim</p>
                    </div>
                    {playlist.movies.length > 0 && (<img src={getImageUrl(playlist.movies[0].poster_url || playlist.movies[0].thumb_url)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15 group-hover:opacity-30 transition-opacity" />)}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ===== MENU SECTION ===== */}
          <section className="mb-6">
            {/* Primary menu group */}
            <div className="bg-[#1a1a1a]/60 border border-white/5 rounded-2xl overflow-hidden mb-4">
              <MenuItem icon={<Bookmark size={18} />} label="Danh sách của tôi" count={watchList.length} onClick={() => setSubView('watchlist')} />
              <MenuItem icon={<History size={18} />} label="Lịch sử xem" count={history.length} onClick={() => setSubView('history')} border />
              <MenuItem icon={<Download size={18} />} label="Tải xuống" onClick={() => setSubView('downloads')} border />
              <MenuItem icon={<Star size={18} />} label="Tùy chọn sở thích" onClick={() => setShowPreferences(true)} border />
            </div>

            {/* Secondary menu group */}
            <div className="bg-[#1a1a1a]/60 border border-white/5 rounded-2xl overflow-hidden mb-4">
              <MenuItem icon={<Bell size={18} />} label="Thông báo" onClick={() => setSubView('notifications')} />
              <MenuItem icon={<HelpCircle size={18} />} label="Trung tâm trợ giúp" onClick={() => setSubView('help')} border />
              <MenuItem icon={<MessageSquare size={18} />} label="Góp ý & Báo lỗi" onClick={() => setShowFeedback(true)} border />
              <MenuItem icon={<SettingsIcon size={18} />} label="Cài đặt ứng dụng" onClick={() => navigate('/settings')} border />
              {user && (user.email?.toLowerCase().includes('tinfood') || user.name.toLowerCase().includes('tinfood')) && (
                <MenuItem icon={<Activity size={18} />} label="Admin Dashboard" onClick={() => navigate('/admin')} border />
              )}
              {!user.isGuest && (
                <MenuItem icon={<Key size={18} />} label="Đổi mật khẩu" onClick={() => navigate('/update-password')} border />
              )}
              <MenuItem icon={<Info size={18} />} label="Lịch sử cập nhật" count="v1.2.0" onClick={() => navigate('/changelog')} border />
            </div>

            {/* Sync & Logout (mobile) */}
            <div className="md:hidden bg-[#1a1a1a]/60 border border-white/5 rounded-2xl overflow-hidden">
              {!user.isGuest && (
                <MenuItem icon={<RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />} label="Đồng bộ dữ liệu" onClick={handleManualSync} />
              )}
              <MenuItem icon={<LogOut size={18} />} label="Đăng xuất" onClick={handleLogout} border danger />
            </div>
          </section>

        </div>
      </div>

      {showFeedback && (
        <FeedbackModal onClose={() => setShowFeedback(false)} />
      )}

      {showPreferences && (
        <TasteProfileModal
          onComplete={() => {
            setShowPreferences(false);
            loadData();
          }}
        />
      )}

      {itemToRemove && (
        <ConfirmModal
          title="Xoá lịch sử?"
          message={`Bạn có chắc chắn muốn xoá phim "${itemToRemove.movie.name}" khỏi lịch sử xem?`}
          confirmLabel="Xoá"
          isDestructive={true}
          onConfirm={confirmRemove}
          onCancel={() => setItemToRemove(null)}
        />
      )}
      <Footer />
    </div>
  );
};

// ----- REUSABLE COMPONENTS -----

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  count?: number | string;
  onClick: () => void;
  border?: boolean;
  danger?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, label, count, onClick, border, danger }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition-colors active:bg-white/10 ${border ? 'border-t border-white/5' : ''}`}
  >
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-full flex items-center justify-center ${danger ? 'bg-red-500/10 text-red-500' : 'bg-primary/10 text-primary'}`}>
        {icon}
      </div>
      <span className={`font-medium text-[15px] ${danger ? 'text-red-500' : 'text-white'}`}>{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {count !== undefined && <span className="text-xs text-gray-500 font-medium">{count}</span>}
      <ChevronRight size={18} className="text-gray-600" />
    </div>
  </button>
);

interface EmptyStateProps {
  icon: React.ReactNode;
  text: string;
  subtitle?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, text, subtitle }) => (
  <div className="flex flex-col items-center justify-center py-20 text-gray-500">
    <div className="mb-4 opacity-30">{icon}</div>
    <p className="text-base font-medium text-gray-400">{text}</p>
    {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
  </div>
);

interface HistoryListItemProps {
  item: WatchHistoryItem;
  onRemove: (e: React.MouseEvent, item: WatchHistoryItem) => void;
}

const HistoryListItem: React.FC<HistoryListItemProps> = ({ item, onRemove }) => {
  const progress = Math.round((item.timestamp / item.duration) * 100);
  const timeAgo = getRelativeTime(item.lastWatched);

  return (
    <div className="flex gap-3 bg-[#1a1a1a]/60 rounded-xl p-3 border border-white/5 hover:border-primary/20 transition-colors relative group">
      <Link to={`/movie/${item.movie.slug}`} className="flex-1 flex gap-3 min-w-0">
        <div className="relative w-24 h-14 rounded-lg overflow-hidden shrink-0 bg-surface">
          <img src={getImageUrl(item.movie.poster_url || item.movie.thumb_url)} alt={item.movie.name} className="w-full h-full object-cover opacity-80" />

          {/* Individual Remove Button on Thumbnail */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove?.(e, item)
            }}
            className="absolute top-1 right-1 z-30 p-1 bg-black/60 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:bg-red-500/80 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            <X size={10} />
          </button>

          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20">
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white text-sm font-semibold truncate group-hover:text-primary transition-colors">{item.movie.name}</h3>
          <p className="text-gray-500 text-xs truncate">{item.episode.name}</p>
          <p className="text-gray-600 text-[11px] mt-1">{timeAgo} • {progress}% đã xem</p>
        </div>
      </Link>
    </div>
  );
};

function getRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  return new Date(timestamp).toLocaleDateString('vi-VN');
}

export default Profile;