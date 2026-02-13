import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Globe, Zap, PlayCircle, Trash2, Info, ChevronRight, Check, Download, Smartphone, Server, Key, FastForward, FileText } from 'lucide-react';
import { storageService } from '../services/storageService';
import { t } from '../services/i18n';
import { AppSettings } from '../types';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches) {
      setIsInstalled(true);
    }

    // Capture install prompt (if triggered here, though Navigation handles it mostly)
    if ((window as any).deferredPrompt) {
       setDeferredPrompt((window as any).deferredPrompt);
    }
  }, []);

  const handleInstallClick = async () => {
    // If we have the prompt in state or window
    const promptEvent = deferredPrompt || (window as any).deferredPrompt;
    if (!promptEvent) return;
    
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      (window as any).deferredPrompt = null;
    }
  };

  const handleSave = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    storageService.saveSettings(updated);
    
    // Reload page to apply new API source globally if changed
    if (newSettings.dataSource) {
       // Small delay to ensure storage writes complete and UI feedback is visible
       setTimeout(() => {
           window.location.reload();
       }, 200);
    }
  };

  const handleClearHistory = () => {
    storageService.clearHistory();
    setShowClearConfirm(false);
  };

  const handleBack = () => {
    // Force navigate to Profile page as Settings is a child of Profile in this app's hierarchy.
    // This resolves issues with unreliable history stacks.
    navigate('/profile');
  };

  return (
    <div className="bg-background min-h-screen pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 flex items-center gap-4 md:pt-8 md:px-8 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        <button onClick={handleBack} className="text-white p-2 hover:bg-white/10 rounded-full transition-colors mt-2">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-white mt-2">{t('settings_title')}</h1>
      </div>

      <div className="p-6 md:p-12 space-y-8 max-w-2xl mx-auto">
        
        {/* App Install Section (Only shows if installable and not installed) */}
        {!isInstalled && deferredPrompt && (
          <section className="animate-fade-in">
             <div className="bg-gradient-to-r from-primary to-yellow-400 rounded-2xl p-1">
                <div className="bg-[#121212] rounded-xl p-5 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                         <Smartphone size={24} />
                      </div>
                      <div>
                         <h3 className="text-white font-bold">Install App</h3>
                         <p className="text-xs text-gray-400">Add to Home Screen for best experience</p>
                      </div>
                   </div>
                   <button 
                     onClick={handleInstallClick}
                     className="bg-primary text-black font-bold px-4 py-2 rounded-lg text-sm hover:scale-105 transition-transform"
                   >
                     Install
                   </button>
                </div>
             </div>
          </section>
        )}

        {/* Data Source Section (Backend Switch) */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Server size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">{t('settings_source')}</h2>
          </div>
          
          <div className="bg-surface rounded-2xl overflow-hidden border border-white/5">
            <div className="p-4 bg-white/5 border-b border-white/5">
                <p className="text-xs text-gray-400">{t('settings_source_desc')}</p>
            </div>
            <button 
              onClick={() => handleSave({ dataSource: 'phimapi' })}
              className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors border-b border-white/5"
            >
              <div className="flex flex-col items-start">
                  <span className="text-white font-medium">PhimApi.com</span>
                  <span className="text-[10px] text-gray-500">Fast, Stable</span>
              </div>
              {settings.dataSource === 'phimapi' && <Check size={20} className="text-primary" />}
            </button>
            <button 
              onClick={() => handleSave({ dataSource: 'ophim' })}
              className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex flex-col items-start">
                  <span className="text-white font-medium">OPhim (ophim17.cc)</span>
                  <span className="text-[10px] text-gray-500">Diverse Library</span>
              </div>
              {settings.dataSource === 'ophim' && <Check size={20} className="text-primary" />}
            </button>
          </div>
        </section>

        {/* Subtitles API Key */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Key size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">SubDL API Key</h2>
          </div>
          
          <div className="bg-surface rounded-2xl p-4 border border-white/5">
            <p className="text-xs text-gray-400 mb-3">Required for finding extra subtitles.</p>
            <input 
               type="text" 
               value={settings.subdlApiKey || ''} 
               onChange={(e) => handleSave({ subdlApiKey: e.target.value })}
               placeholder="Enter your SubDL API Key"
               className="w-full bg-black/30 text-white px-4 py-3 rounded-xl border border-white/10 focus:border-primary/50 outline-none text-sm"
            />
          </div>
        </section>

        {/* Language Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Globe size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">{t('settings_language')}</h2>
          </div>
          
          <div className="bg-surface rounded-2xl overflow-hidden border border-white/5">
            <button 
              onClick={() => handleSave({ language: 'en' })}
              className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors border-b border-white/5"
            >
              <span className="text-white font-medium">English</span>
              {settings.language === 'en' && <Check size={20} className="text-primary" />}
            </button>
            <button 
              onClick={() => handleSave({ language: 'vi' })}
              className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors"
            >
              <span className="text-white font-medium">Tiếng Việt</span>
              {settings.language === 'vi' && <Check size={20} className="text-primary" />}
            </button>
          </div>
        </section>

        {/* Performance Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Zap size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">{t('settings_performance')}</h2>
          </div>
          
          <div className="bg-surface rounded-2xl p-4 md:p-6 border border-white/5">
            <div className="flex bg-black/40 rounded-xl p-1 mb-4 relative">
              <div 
                className={`absolute top-1 bottom-1 w-[48%] bg-primary/20 border border-primary/50 rounded-lg transition-all duration-300 ${settings.performanceMode === 'beauty' ? 'left-1' : 'left-[51%]'}`} 
              />
              
              <button 
                onClick={() => handleSave({ performanceMode: 'beauty' })}
                className={`flex-1 py-3 text-sm font-bold text-center z-10 transition-colors ${settings.performanceMode === 'beauty' ? 'text-primary' : 'text-gray-500'}`}
              >
                {t('settings_beauty')}
              </button>
              <button 
                onClick={() => handleSave({ performanceMode: 'light' })}
                className={`flex-1 py-3 text-sm font-bold text-center z-10 transition-colors ${settings.performanceMode === 'light' ? 'text-primary' : 'text-gray-500'}`}
              >
                {t('settings_light')}
              </button>
            </div>
            
            <p className="text-sm text-gray-400 leading-relaxed">
              {settings.performanceMode === 'beauty' 
                ? "Experience rich visuals. Background trailers and high-quality animations are enabled. Consumes more data and battery."
                : "Optimized for speed. Trailers and heavy animations are disabled to save battery and reduce data usage."
              }
            </p>
          </div>
        </section>

        {/* Playback Section */}
        <section>
           <div className="flex items-center gap-2 mb-4 text-primary">
            <PlayCircle size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">{t('settings_playback')}</h2>
          </div>
          
          <div className="bg-surface rounded-2xl overflow-hidden border border-white/5 space-y-px">
             {/* Autoplay */}
             <div className="flex items-center justify-between p-4 md:p-5 bg-surface">
               <div>
                  <h3 className="text-white font-medium">{t('settings_autoplay')}</h3>
                  <p className="text-xs text-gray-500">{t('settings_autoplay_desc')}</p>
               </div>
               <button 
                 onClick={() => handleSave({ autoplay: !settings.autoplay })}
                 className={`w-12 h-7 rounded-full transition-colors relative ${settings.autoplay ? 'bg-primary' : 'bg-white/10'}`}
               >
                 <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${settings.autoplay ? 'left-6 shadow-md' : 'left-1'}`} />
               </button>
             </div>

             {/* Auto Skip Ads */}
             <div className="flex items-center justify-between p-4 md:p-5 bg-surface border-t border-white/5">
               <div>
                  <div className="flex items-center gap-2">
                     <h3 className="text-white font-medium">Auto Skip Ads</h3>
                     <FastForward size={14} className="text-primary" />
                  </div>
                  <p className="text-xs text-gray-500">Automatically jump past integrated ad segments.</p>
               </div>
               <button 
                 onClick={() => handleSave({ autoSkipAds: !settings.autoSkipAds })}
                 className={`w-12 h-7 rounded-full transition-colors relative ${settings.autoSkipAds ? 'bg-primary' : 'bg-white/10'}`}
               >
                 <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${settings.autoSkipAds ? 'left-6 shadow-md' : 'left-1'}`} />
               </button>
             </div>

             {/* Skip Interval */}
             <div className="p-4 md:p-5 bg-surface border-t border-white/5">
               <div className="mb-3">
                  <h3 className="text-white font-medium">{t('settings_skip_interval')}</h3>
                  <p className="text-xs text-gray-500">{t('settings_skip_desc')}</p>
               </div>
               <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 15, 20].map((val) => (
                    <button
                      key={val}
                      onClick={() => handleSave({ skipInterval: val })}
                      className={`py-2 md:py-3 rounded-lg text-sm font-bold transition-all ${settings.skipInterval === val ? 'bg-primary text-black' : 'bg-black/30 text-gray-400 hover:bg-white/10'}`}
                    >
                      {val}s
                    </button>
                  ))}
               </div>
             </div>
          </div>
        </section>

        {/* Data & Storage */}
        <section>
           <div className="flex items-center gap-2 mb-4 text-red-400">
            <Trash2 size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">{t('settings_data')}</h2>
          </div>
          
          <div className="bg-surface rounded-2xl overflow-hidden border border-white/5">
             {!showClearConfirm ? (
               <button 
                onClick={() => setShowClearConfirm(true)}
                className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors text-red-400"
               >
                 <span className="font-medium">{t('settings_clear_history')}</span>
                 <ChevronRight size={18} />
               </button>
             ) : (
                <div className="p-4 md:p-5 bg-red-500/10">
                   <p className="text-white text-sm mb-3">{t('settings_confirm')}</p>
                   <div className="flex gap-3">
                      <button 
                        onClick={handleClearHistory}
                        className="bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-600"
                      >
                        Confirm
                      </button>
                      <button 
                        onClick={() => setShowClearConfirm(false)}
                        className="bg-white/10 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-white/20"
                      >
                        {t('settings_cancel')}
                      </button>
                   </div>
                </div>
             )}
          </div>
        </section>
        
        {/* About & Legal Link */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-gray-400">
            <Info size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">Information</h2>
          </div>
          
          <div className="bg-surface rounded-2xl overflow-hidden border border-white/5">
            <button 
              onClick={() => navigate('/about')}
              className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-300">
                      <FileText size={20} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-white font-medium">About, Terms & Privacy</span>
                    <span className="text-[10px] text-gray-500">Legal Information and Disclaimers</span>
                  </div>
              </div>
              <ChevronRight size={18} className="text-gray-500" />
            </button>
          </div>
        </section>

        {/* Version Footer */}
        <div className="text-center pt-4 opacity-30">
           <h3 className="text-white font-bold text-sm">LoPhim v1.2.0</h3>
        </div>

      </div>
    </div>
  );
};

export default Settings;