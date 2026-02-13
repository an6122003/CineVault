import React, { useState, useEffect } from 'react';
import { Home, Search, Calendar, User, Bell, LogOut, Settings, Cast, Download, Share, PlusSquare, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { t } from '../services/i18n';
import { storageService } from '../services/storageService';

interface NavigationProps {
  showTopNav?: boolean;
}

const Navigation: React.FC<NavigationProps> = ({ showTopNav = true }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [isScrolled, setIsScrolled] = useState(false);
  const user = storageService.getUser();

  const [isInstallable, setIsInstallable] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [isCastConnected, setIsCastConnected] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                        (window as any).navigator.standalone;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

    if (!isStandalone) {
       if (isIOS) setIsInstallable(true);
       else {
          if ((window as any).deferredPrompt) setIsInstallable(true);
          const handler = (e: any) => {
            e.preventDefault();
            (window as any).deferredPrompt = e;
            setIsInstallable(true);
          };
          window.addEventListener('beforeinstallprompt', handler);
          return () => {
             window.removeEventListener('scroll', handleScroll);
             window.removeEventListener('beforeinstallprompt', handler);
          };
       }
    }
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const initCastListener = () => {
       if (window.cast && window.cast.framework) {
          const context = window.cast.framework.CastContext.getInstance();
          if (context.getCastState() === 'CONNECTED') setIsCastConnected(true);
          context.addEventListener(window.cast.framework.CastContextEventType.CAST_STATE_CHANGED, (e: any) => {
            setIsCastConnected(e.castState === 'CONNECTED');
          });
       }
    };
    initCastListener();
    const interval = setInterval(initCastListener, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleCastClick = () => {
     if (window.cast && window.cast.framework) {
        window.cast.framework.CastContext.getInstance().requestSession();
     }
  };

  const handleInstallClick = async () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    if (isIOS) { setShowIOSInstructions(true); return; }
    const promptEvent = (window as any).deferredPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') setIsInstallable(false);
    }
  };

  const isActive = (path: string) => currentPath === path ? 'text-primary' : 'text-gray-400 hover:text-white';

  return (
    <>
      {showIOSInstructions && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center animate-fade-in" onClick={() => setShowIOSInstructions(false)}>
           <div className="bg-[#1E1E1E] w-full max-w-md p-6 rounded-t-3xl md:rounded-3xl border-t md:border border-white/10 relative" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowIOSInstructions(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
              <div className="flex flex-col items-center text-center space-y-4 pt-2">
                 <img src="/Assets/logo-no-text.webp" alt="Logo" className="w-16 h-16 object-contain drop-shadow-[0_0_10px_rgba(243,211,96,0.5)]" />
                 <h3 className="text-xl font-bold text-white">Install Lọ Phim</h3>
                 <p className="text-gray-400 text-sm">Add Lọ Phim to your home screen for the best experience.</p>
                 <div className="w-full bg-black/20 rounded-xl p-4 space-y-3 text-left mt-4">
                    <div className="flex items-center gap-3 text-white"><Share size={20} className="text-blue-500" /><span>1. Tap the <span className="font-bold">Share</span> button.</span></div>
                    <div className="flex items-center gap-3 text-white"><PlusSquare size={20} /><span>2. Tap <span className="font-bold">Add to Home Screen</span>.</span></div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {showTopNav && (
        <div className={`md:hidden fixed top-0 left-0 right-0 z-40 transition-all duration-300 px-4 flex items-center justify-between ${isScrolled ? 'bg-[#121212]/95 backdrop-blur-xl pt-[env(safe-area-inset-top)] pb-2 shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent pt-[env(safe-area-inset-top)] pb-4'}`}>
           <Link to="/" className="flex items-center gap-2 mt-2">
              <img src="/Assets/logo-no-text.webp" alt="Logo" className="h-8 w-8 object-contain" />
              <span className="font-black text-primary tracking-tighter text-lg">LỌ PHIM</span>
           </Link>
           <div className="flex items-center gap-4 mt-2">
              {isInstallable && (
                <button onClick={handleInstallClick} className="bg-primary/20 text-primary px-3 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-black border border-primary/20 animate-pulse uppercase tracking-tighter"><Download size={12} />Install</button>
              )}
              <button onClick={handleCastClick} className={`${isCastConnected ? 'text-primary bg-white/10' : 'text-gray-300'} p-2 rounded-full`}><Cast size={20} fill={isCastConnected ? 'currentColor' : 'none'} /></button>
              <Link to="/profile" className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                 <img src={user?.avatar || `https://ui-avatars.com/api/?name=User&background=F3D360&color=000`} alt="Profile" className="w-full h-full object-cover"/>
              </Link>
           </div>
        </div>
      )}

      {showTopNav && (
      <div className={`hidden md:flex fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-[#121212]/95 backdrop-blur-xl py-3 shadow-2xl' : 'bg-gradient-to-b from-black/80 to-transparent py-6'}`}>
        <div className="w-full px-8 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link to="/" className="flex items-center gap-3 group">
              <img src="/Assets/logo-no-text.webp" alt="Logo" className="h-10 w-10 object-contain group-hover:scale-110 transition-transform" />
              <span className="font-black text-primary tracking-tighter text-2xl group-hover:text-white transition-colors">LỌ PHIM</span>
            </Link>
            <div className="flex items-center gap-8">
              <Link to="/" className={`text-sm font-bold tracking-wide transition-colors ${isActive('/')}`}>{t('nav_home')}</Link>
              <Link to="/category/phim-bo" className={`text-sm font-bold tracking-wide transition-colors ${isActive('/category/phim-bo')}`}>Series</Link>
              <Link to="/category/phim-le" className={`text-sm font-bold tracking-wide transition-colors ${isActive('/category/phim-le')}`}>Movies</Link>
            </div>
          </div>
          <div className="flex items-center gap-6">
            {isInstallable && (
                <button onClick={handleInstallClick} className="bg-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold border border-white/10 hover:bg-white/20 transition-all"><Download size={16} />Install App</button>
            )}
            <button onClick={handleCastClick} className={`transition-colors ${isCastConnected ? 'text-primary' : 'text-gray-300 hover:text-white'}`}><Cast size={20} fill={isCastConnected ? 'currentColor' : 'none'} /></button>
            <Link to="/search" className={`text-gray-300 hover:text-white transition-colors ${isActive('/search')}`}><Search size={20} /></Link>
            <button className="text-gray-300 hover:text-white transition-colors"><Bell size={20} /></button>
            <Link to="/profile" className="flex items-center gap-3 group">
                <div className="w-9 h-9 rounded-lg overflow-hidden border border-white/20 group-hover:border-primary transition-colors">
                  <img src={user?.avatar || `https://ui-avatars.com/api/?name=User&background=F3D360&color=000`} alt="Avatar" className="w-full h-full object-cover" />
                </div>
            </Link>
          </div>
        </div>
      </div>
      )}

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#121212]/95 backdrop-blur-lg border-t border-white/5 z-50 pb-safe">
        <div className="flex justify-around items-center h-16">
          <Link to="/" className={`flex flex-col items-center gap-1 ${isActive('/')}`}><Home size={24} /><span className="text-[10px] font-medium">{t('nav_home')}</span></Link>
          <Link to="/search" className={`flex flex-col items-center gap-1 ${isActive('/search')}`}><Search size={24} /><span className="text-[10px] font-medium">{t('nav_search')}</span></Link>
          <Link to="/profile" className={`flex flex-col items-center gap-1 ${isActive('/profile')}`}><User size={24} /><span className="text-[10px] font-medium">{t('nav_profile')}</span></Link>
        </div>
      </div>
    </>
  );
};

export default Navigation;