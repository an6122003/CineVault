import React from 'react';

interface SplashScreenProps {
  fading: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ fading }) => {
  return (
    <div className={`fixed inset-0 z-[200] bg-[#121212] flex flex-col items-center justify-center transition-opacity duration-700 ease-out ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="relative flex flex-col items-center">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
        
        {/* Icon */}
        <div className="relative z-10 w-48 h-48 md:w-64 md:h-64 flex items-center justify-center mb-4 animate-float">
           <img src="/Assets/logo.webp" alt="Lọ Phim" className="w-full h-full object-contain drop-shadow-2xl" />
        </div>
      </div>

      {/* Loading Indicator */}
      <div className="absolute bottom-12 md:bottom-20 flex flex-col items-center gap-3">
         <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-1/3 rounded-full animate-loading-bar"></div>
         </div>
         <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest animate-pulse">Loading Library...</p>
      </div>
    </div>
  );
};

export default SplashScreen;