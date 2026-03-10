import React from 'react';

interface SplashScreenProps {
  fading: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ fading }) => {
  return (
    <div className={`fixed inset-0 z-[200] bg-gradient-to-br from-background via-surface to-background flex flex-col items-center justify-center transition-opacity duration-700 ease-out ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="relative flex flex-col items-center">
        {/* Multi-layered Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-glow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[80px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary-light/30 rounded-full blur-[60px] animate-glow" style={{ animationDelay: '0.5s' }} />

        {/* Brand Text Logo */}
        <div className="relative z-10 flex items-center justify-center mb-4 animate-float">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-blue tracking-tighter text-5xl md:text-7xl">CineVault</span>
        </div>

        <p className="text-sm md:text-base text-primary font-medium tracking-widest uppercase mt-4">
          Cinematic Experience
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