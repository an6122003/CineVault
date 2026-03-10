import React, { useState, useRef } from 'react';
import { ShieldCheck, ChevronDown } from 'lucide-react';

interface TermsModalProps {
  onAccept: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ onAccept }) => {
  const [hasScrolled, setHasScrolled] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Show accept button when user is near bottom
    if (scrollHeight - scrollTop - clientHeight < 100) {
      setHasScrolled(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-surface/70 backdrop-blur-3xl w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 text-center shrink-0">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck size={32} className="text-primary" />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Welcome to CineVault</h2>
            <p className="text-gray-400 text-sm mt-2">Please read and accept our full terms and policies to continue.</p>
        </div>

        {/* Scrollable Content - Full Text */}
        <div 
            ref={contentRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-6 space-y-10 text-gray-300 text-sm leading-relaxed scroll-smooth"
        >
            {/* Section 1 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="bg-primary text-black w-6 h-6 flex items-center justify-center rounded-xl text-xs font-black">1</span>
                    ABOUT THIS DEMO (NON-COMMERCIAL)
                </h3>
                <div className="space-y-3 bg-surface/50 p-4 rounded-xl border border-white/5">
                    <p>CineVault is a <strong>portfolio demonstration project</strong> created to showcase Front-End engineering, UI/UX design, and modern web development practices.</p>
                    <p>Important details about this project:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><strong className="text-white">Not For Sale:</strong> This application is strictly for portfolio demonstration and educational purposes. It is not a commercial product.</li>
                        <li><strong className="text-white">Not For Commercial Purpose:</strong> No revenue, subscription, or monetization is generated from this project.</li>
                        <li><strong className="text-white">No Piracy Tolerated:</strong> Distributing unlicensed or copyrighted material is strictly prohibited. This interface is built to showcase layout and features, utilizing sanitized or mock data.</li>
                    </ul>
                </div>
            </section>

            {/* Section 2 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2 text-red-400">
                    <span className="bg-red-500/20 text-red-400 w-6 h-6 flex items-center justify-center rounded-xl text-xs font-black">2</span>
                    DISCLAIMER
                </h3>
                <div className="space-y-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-gray-300">
                    <p>By interacting with this demo, you acknowledge:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><strong className="text-white">Demo Data Only:</strong> Any media or imagery displayed is for visual structure testing only and holds no real streaming value.</li>
                        <li><strong className="text-white">No Real Features:</strong> User authentication and viewing capabilities are mocked to simulate a real-world application.</li>
                    </ul>
                </div>
            </section>

            <div className="h-4" /> 
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-white/10 bg-surface shrink-0">
            {!hasScrolled && (
                 <div className="text-center text-[10px] text-gray-500 mb-3 animate-pulse flex justify-center items-center gap-1">
                    Scroll down to accept <ChevronDown size={12}/>
                 </div>
            )}
            <button 
                onClick={onAccept}
                className="w-full bg-primary text-black font-black py-4 rounded-xl hover:bg-yellow-400 active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50 disabled:grayscale"
                // Optional: Enable this to force scrolling
                // disabled={!hasScrolled} 
            >
                I Have Read & Agree
            </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;