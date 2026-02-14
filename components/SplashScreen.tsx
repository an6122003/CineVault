import React from 'react';

interface SplashScreenProps {
  fading: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ fading }) => {
  return (
    <div className={`fixed inset-0 z-[200] bg-gradient-to-br from-[#0a0a0a] via-[#0f0f0f] to-[#0a0a0a] flex flex-col items-center justify-center transition-opacity duration-700 ease-out ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="relative flex flex-col items-center">
        {/* Multi-layered Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-glow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[80px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary-light/30 rounded-full blur-[60px] animate-glow" style={{ animationDelay: '0.5s' }} />

        {/* Icon with Enhanced Shadow */}
        <div className="relative z-10 w-56 h-56 md:w-72 md:h-72 flex items-center justify-center mb-8 animate-float">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          <img
            src="/Assets/logo-no-text.webp"
            alt="Lọ Phim"
            className="relative w-full h-full object-contain drop-shadow-2xl"
            style={{ filter: 'drop-shadow(0 0 30px rgba(255, 215, 0, 0.3))' }}
          />
        </div>

        {/* Brand Text */}
        <h1 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
          Lọ Phim
        </h1>
        <p className="text-sm md:text-base text-primary font-medium tracking-widest uppercase">
          Phim Hay Vãi Lọ
        </p>
      </div>

      {/* Enhanced Loading Indicator */}
      <div className="absolute bottom-16 md:bottom-24 flex flex-col items-center gap-4">
        <div className="w-40 h-1.5 bg-white/5 rounded-full overflow-hidden relative">
          <div className="h-full bg-gradient-to-r from-primary-dark via-primary to-primary-light w-1/2 rounded-full animate-loading-bar shadow-lg shadow-primary/50"></div>
          <div className="absolute inset-0 bg-shimmer animate-shimmer"></div>
        </div>
        <p className="text-xs text-gray-500 font-semibold uppercase tracking-[0.2em] animate-pulse">Loading Your Cinema...</p>
      </div>
    </div>
  );
};

export default SplashScreen;