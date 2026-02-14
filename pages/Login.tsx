import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { CATEGORIES } from '../services/movieService';
import { t } from '../services/i18n';
import { Lock, Mail, AlertCircle, User, ChevronRight, ArrowLeft, CheckCircle, Globe } from 'lucide-react';

const Login: React.FC = () => {
  const [step, setStep] = useState<'login' | 'forgot_password' | 'genres'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  // Local state to force re-render on language change
  const [lang, setLang] = useState<'en' | 'vi'>(storageService.getSettings().language || 'en');
  
  const navigate = useNavigate();

  // Redirect to home if already logged in
  useEffect(() => {
    const user = storageService.getUser();
    if (user) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'vi' : 'en';
    setLang(newLang);
    storageService.saveSettings({ ...storageService.getSettings(), language: newLang });
  };

  const proceedToGenres = async () => {
    // Check if user already has preferences saved
    const prefs = storageService.getPreferences();
    if (prefs.likedGenres.length > 0) {
        navigate('/', { replace: true });
    } else {
        setStep('genres');
        setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) return;

    setLoading(true);
    try {
      await storageService.login(email, password);
      // Short delay for UX
      setTimeout(proceedToGenres, 500);
    } catch (err: any) {
      console.error(err);
      setError(err.message || t('login_failed'));
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    if (!email.trim()) {
        setError("Please enter your email address.");
        return;
    }

    setLoading(true);
    try {
        await storageService.resetPassword(email);
        setSuccessMsg(t('login_check_email'));
    } catch (err: any) {
        setError(err.message || "Failed to send reset link.");
    } finally {
        setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    setLoading(true);
    storageService.loginGuest();
    setTimeout(proceedToGenres, 500);
  };

  const toggleGenre = (slug: string) => {
    if (selectedGenres.includes(slug)) {
        setSelectedGenres(selectedGenres.filter(s => s !== slug));
    } else {
        setSelectedGenres([...selectedGenres, slug]);
    }
  };

  const finishSetup = () => {
    selectedGenres.forEach(slug => storageService.toggleGenrePreference(slug));
    // Trigger sync
    storageService.syncPush();
    navigate('/', { replace: true });
  };

  // --- RENDER: GENRE SELECTION ---
  if (step === 'genres') {
      // Determine if forced (first time login usually implies existing prefs are empty)
      const isForced = storageService.getPreferences().likedGenres.length === 0;

      return (
        <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-6 relative overflow-hidden animate-fade-in pb-safe">
             <div className="z-10 w-full max-w-lg flex flex-col items-center">
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-black text-white uppercase mb-2">{t('genre_title')}</h1>
                  <p className="text-gray-400 text-sm">{t('genre_subtitle')}</p>
                </div>

                <div className="w-full grid grid-cols-2 md:grid-cols-3 gap-3 mb-8 max-h-[50vh] overflow-y-auto no-scrollbar mask-gradient-b">
                    {CATEGORIES.map(cat => {
                        const isSelected = selectedGenres.includes(cat.slug);
                        return (
                            <button
                                key={cat.slug}
                                onClick={() => toggleGenre(cat.slug)}
                                className={`p-4 rounded-2xl font-bold text-sm transition-all border flex flex-col items-center justify-center gap-2 relative overflow-hidden group ${isSelected ? 'bg-primary text-black border-primary scale-105 shadow-lg shadow-primary/20' : 'bg-surface text-gray-400 border-white/5 hover:bg-white/10'}`}
                            >
                                <span className="relative z-10">{cat.name}</span>
                                {isSelected && <div className="absolute inset-0 bg-white/20 z-0 animate-pulse" />}
                            </button>
                        );
                    })}
                </div>

                <button 
                    onClick={finishSetup}
                    disabled={selectedGenres.length < 3}
                    className="w-full bg-primary text-black font-black py-4 rounded-2xl hover:bg-yellow-400 transition-all disabled:opacity-30 disabled:grayscale mt-4 active:scale-95 duration-200 shadow-[0_10px_30px_rgba(243,211,96,0.2)] uppercase tracking-widest flex items-center justify-center gap-2"
                >
                    {t('genre_start')} <ChevronRight size={20} />
                </button>
                
                {/* Only show skip if NOT forced (i.e. if they already had prefs, but somehow landed here, or if we decide to relax it) */}
                {!isForced && (
                    <button 
                    onClick={() => navigate('/', { replace: true })}
                    className="mt-6 text-gray-500 text-xs font-bold uppercase tracking-widest hover:text-white"
                    >
                    {t('genre_skip')}
                    </button>
                )}
             </div>
        </div>
      );
  }

  // --- RENDER: FORGOT PASSWORD ---
  if (step === 'forgot_password') {
    return (
        <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-6 relative overflow-hidden animate-fade-in">
             <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]" />
             
             <button 
                onClick={toggleLanguage}
                className="absolute top-6 right-6 z-20 bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all border border-white/5 backdrop-blur-md"
             >
                <Globe size={14} />
                {lang === 'en' ? 'EN' : 'VI'}
             </button>

             <div className="z-10 w-full max-w-md flex flex-col items-center">
                <button onClick={() => { setStep('login'); setError(null); setSuccessMsg(null); }} className="self-start mb-6 text-gray-400 hover:text-white flex items-center gap-2">
                    <ArrowLeft size={20} /> {t('login_back_login')}
                </button>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">{t('login_reset_title')}</h1>
                    <p className="text-gray-400 text-sm">{t('login_reset_desc')}</p>
                </div>

                <form onSubmit={handleForgotPassword} className="w-full space-y-4 max-w-sm">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-2 text-red-400 text-xs font-bold">
                        <AlertCircle size={16} />
                        <span>{error}</span>
                        </div>
                    )}
                    {successMsg && (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 flex items-center gap-2 text-green-400 text-xs font-bold">
                        <CheckCircle size={16} />
                        <span>{successMsg}</span>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('login_email_placeholder')}
                            className="w-full bg-[#1E1E1E] text-white pl-12 pr-6 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/50 transition-all placeholder:text-gray-600 text-sm font-bold shadow-xl"
                            autoFocus
                            required
                            />
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={loading || !email.trim()}
                        className="w-full bg-primary text-black font-black py-4 rounded-2xl hover:bg-yellow-400 transition-all disabled:opacity-30 disabled:grayscale mt-4 active:scale-95 duration-200 shadow-[0_10px_30px_rgba(243,211,96,0.2)] uppercase tracking-widest"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto" /> : t('login_send_link')}
                    </button>
                </form>
             </div>
        </div>
    );
  }

  // --- RENDER: LOGIN ---
  return (
    <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-6 relative overflow-hidden animate-fade-in">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]" />
      
      <button 
         onClick={toggleLanguage}
         className="absolute top-6 right-6 z-20 bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all border border-white/5 backdrop-blur-md"
      >
         <Globe size={14} />
         {lang === 'en' ? 'EN' : 'VI'}
      </button>

      <div className="z-10 w-full max-w-sm flex flex-col items-center">
        <div className="mb-8 relative group">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full group-hover:bg-primary/30 transition-all duration-1000" />
          <div className="w-32 h-32 md:w-48 md:h-48 relative z-10 flex items-center justify-center animate-pulse">
             <img src="/Assets/logo-no-text.webp" alt="Logo" className="w-full h-full object-contain drop-shadow-[0_0_30px_rgba(243,211,96,0.3)]" />
          </div>
        </div>

        <div className="text-center mb-10">
          <p className="text-primary font-black text-sm tracking-widest uppercase opacity-80">{t('login_subtitle')}</p>
        </div>

        <form onSubmit={handleLogin} className="w-full space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-2 text-red-400 text-xs font-bold">
               <AlertCircle size={16} />
               <span>{error}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t('login_account')}</label>
            <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('login_email_placeholder')}
                  className="w-full bg-[#1E1E1E] text-white pl-12 pr-6 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/50 transition-all placeholder:text-gray-600 text-sm font-bold shadow-xl"
                  autoFocus
                  required
                />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{t('login_password')}</label>
                <button 
                  type="button" 
                  onClick={() => setStep('forgot_password')}
                  className="text-[10px] font-bold text-primary hover:text-white transition-colors uppercase tracking-wider"
                >
                  {t('login_forgot_password')}
                </button>
            </div>
            <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('login_password_placeholder')}
                  className="w-full bg-[#1E1E1E] text-white pl-12 pr-6 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/50 transition-all placeholder:text-gray-600 text-sm font-bold shadow-xl"
                  required
                />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading || !email.trim() || !password.trim()}
            className="w-full bg-primary text-black font-black py-4 rounded-2xl hover:bg-yellow-400 transition-all disabled:opacity-30 disabled:grayscale mt-4 active:scale-95 duration-200 shadow-[0_10px_30px_rgba(243,211,96,0.2)] uppercase tracking-widest flex items-center justify-center gap-2"
          >
            {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : t('login_btn')}
          </button>
        </form>

        <div className="flex items-center w-full my-6">
           <div className="h-px bg-white/10 flex-1" />
           <span className="px-4 text-[10px] text-gray-500 font-bold uppercase tracking-widest">OR</span>
           <div className="h-px bg-white/10 flex-1" />
        </div>

        <button 
          onClick={handleGuestLogin}
          className="w-full bg-white/5 text-gray-300 font-bold py-4 rounded-2xl hover:bg-white/10 hover:text-white transition-all active:scale-95 duration-200 border border-white/5 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
        >
          <User size={16} />
          {t('login_guest')}
        </button>
      </div>
    </div>
  );
};

export default Login;