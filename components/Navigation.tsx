import React, { useState, useEffect } from 'react';
import { Home, Search, Calendar, User, Bell, LogOut, Settings, Cast, Download, Share, PlusSquare, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { t } from '../services/i18n';
import { storageService } from '../services/storageService';
import { Capacitor } from '@capacitor/core';
import { Chromecast } from '@caprockapps/capacitor-chromecast';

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

  const handleCastClick = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await Chromecast.requestSession();
        setIsCastConnected(true);
      } catch (e) {
        alert("Failed to connect to Cast device. Please ensure you are on the same Wi-Fi network.");
      }
      return;
    }

    if (window.cast && window.cast.framework) {
      try {
        window.cast.framework.CastContext.getInstance().requestSession();
      } catch (e) {
        alert("Casting error. Make sure you are on a compatible Chrome network.");
      }
    } else {
      alert("Casting is not supported directly in this browser version. Please cast from a computer or supported Chrome browser.");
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
        <div className={`md:hidden fixed top-0 left-0 right-0 z-40 transition-all duration-500 px-4 flex items-center justify-between pt-[env(safe-area-inset-top)] border-b ${isScrolled ? 'bg-black/60 backdrop-blur-2xl pb-3 shadow-2xl border-white/5' : 'bg-black/0 pb-6 border-transparent'}`}>
          <div className={`absolute inset-0 bg-gradient-to-b from-black/95 via-black/40 to-transparent -z-10 transition-opacity duration-500 ${isScrolled ? 'opacity-0' : 'opacity-100'}`} />
          <Link to="/" className="flex items-center gap-2 mt-2">
            <img src="/Assets/logo-no-text.webp" alt="Logo" className="h-8 w-8 object-contain drop-shadow-lg" />
            <span className="font-black text-primary tracking-tighter text-xl drop-shadow-md">LỌ PHIM</span>
          </Link>
          <div className="flex items-center gap-4 mt-2">
            {isInstallable && (
              <button onClick={handleInstallClick} className="bg-primary text-black px-3 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-black shadow-lg shadow-primary/20 active:scale-95"><Download size={12} />INSTALL</button>
            )}
            <button onClick={handleCastClick} className={`${isCastConnected ? 'text-primary' : 'text-white'} p-2`}><Cast size={20} fill={isCastConnected ? 'currentColor' : 'none'} /></button>
            <Link to="/profile" className="w-9 h-9 rounded-xl overflow-hidden border-2 border-white/10 shadow-lg">
              <img src={user?.avatar || `https://ui-avatars.com/api/?name=User&background=F3D360&color=000`} alt="Profile" className="w-full h-full object-cover" />
            </Link>
          </div>
        </div>
      )}

      {showTopNav && (
        <div className={`hidden md:flex fixed top-0 left-0 right-0 z-50 transition-all duration-700 px-12 lg:px-20 items-center justify-between border-b ${isScrolled ? 'bg-black/60 backdrop-blur-3xl py-3 shadow-[0_8px_32px_rgba(0,0,0,0.5)] border-white/5' : 'bg-black/0 py-8 border-transparent'}`}>
          <div className={`absolute inset-0 bg-gradient-to-b from-black/95 via-black/20 to-transparent -z-10 transition-opacity duration-700 ${isScrolled ? 'opacity-0' : 'opacity-100'}`} />
          <div className="flex items-center gap-16">
            <Link to="/" className="flex items-center gap-3 group">
              <img src="/Assets/logo-no-text.webp" alt="Logo" className="h-10 w-10 object-contain group-hover:scale-110 transition-transform duration-500" />
              <span className="font-black text-primary tracking-tighter text-2xl group-hover:text-white transition-colors duration-300">LỌ PHIM</span>
            </Link>
            <div className="flex items-center gap-10">
              <Link to="/" className={`text-sm font-black tracking-widest uppercase transition-all duration-300 hover:scale-105 ${isActive('/')}`}>{t('nav_home')}</Link>
              <Link to="/category/phim-bo" className={`text-sm font-black tracking-widest uppercase transition-all duration-300 hover:scale-105 ${isActive('/category/phim-bo')}`}>Series</Link>
              <Link to="/category/phim-le" className={`text-sm font-black tracking-widest uppercase transition-all duration-300 hover:scale-105 ${isActive('/category/phim-le')}`}>Movies</Link>
            </div>
          </div>
          <div className="flex items-center gap-8">
            {isInstallable && (
              <button onClick={handleInstallClick} className="bg-white/10 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black border border-white/10 hover:bg-primary hover:text-black hover:border-primary transition-all duration-300 shadow-xl overflow-hidden group/install relative">
                <span className="absolute inset-0 bg-primary translate-y-full group-hover/install:translate-y-0 transition-transform duration-300 -z-10" />
                <Download size={16} /> Install App
              </button>
            )}
            <button onClick={handleCastClick} className={`transition-all duration-300 hover:scale-110 ${isCastConnected ? 'text-primary' : 'text-white/70 hover:text-white'}`}><Cast size={22} fill={isCastConnected ? 'currentColor' : 'none'} /></button>
            <Link to="/search" className={`transition-all duration-300 hover:scale-110 ${isActive('/search')}`}><Search size={22} /></Link>
            <Link to="/profile" state={{ subView: 'notifications' }} className={`transition-all duration-300 hover:scale-110 ${isActive('/profile') ? 'text-primary' : 'text-white/70 hover:text-white'}`}><Bell size={22} /></Link>
            <Link to="/profile" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-white/10 group-hover:border-primary transition-all duration-500 shadow-xl">
                <img src={user?.avatar || `https://ui-avatars.com/api/?name=User&background=F3D360&color=000`} alt="Avatar" className="w-full h-full object-cover" />
              </div>
            </Link>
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