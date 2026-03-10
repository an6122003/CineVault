import React from 'react';
import { X, ChevronRight, Smartphone, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';
import MarkdownRenderer from './MarkdownRenderer';

interface Props {
    announcement: any;
    onClose: () => void;
}

const AnnouncementModal: React.FC<Props> = ({ announcement, onClose }) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            {/* Scene Background (Overlay) */}
            <div
                className="absolute inset-0 bg-[#0F172A] transition-opacity"
                onClick={onClose}
            >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_30%_20%,rgba(90,50,140,0.35),transparent_60%),radial-gradient(ellipse_100%_70%_at_75%_80%,rgba(20,60,120,0.3),transparent_55%),radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(200,160,60,0.08),transparent_50%),linear-gradient(180deg,#0d0d14_0%,#111118_50%,#0a0a10_100%)] opacity-80 mix-blend-screen" />
                <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
            </div>

            {/* Modal Container */}
            <div
                className="relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto no-scrollbar bg-surface/70 backdrop-blur-3xl border border-white/10 rounded-[24px] shadow-2xl z-10 animate-in zoom-in-95 slide-in-from-bottom-5 duration-500"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full border border-white/10 bg-white/5 text-gray-400 flex items-center justify-center hover:bg-white/10 hover:text-white hover:rotate-90 transition-all z-20 backdrop-blur-sm"
                >
                    <X size={18} />
                </button>

                {/* Header */}
                <div className="pt-10 px-6 sm:px-9 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/5 text-[11px] font-semibold tracking-widest uppercase text-gray-400 mb-5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4EDCD4] animate-pulse" />
                        CineVault
                    </div>
                    <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#F8FAFC] mb-1.5 leading-[1.3]">
                        <span className="inline-block animate-bounce">🚀</span> Portfolio Update
                    </h1>
                    <p className="text-sm font-medium text-[#F8FAFC]/60 mb-1.5">Showcasing new frontend patterns</p>

                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-br from-[#10B981]/10 to-[#10B981]/5 border border-[#10B981]/20 mt-4">
                        <span className="text-[10px] font-bold tracking-[1.2px] uppercase text-[#059669]">Version</span>
                        <span className="text-[18px] font-black text-transparent bg-clip-text bg-gradient-to-br from-[#10B981] to-[#34D399]">v2.0.0</span>
                    </div>
                </div>

                {/* Body */}
                <div className="px-6 sm:px-9 py-7 sm:py-8">
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-5" />

                    <p className="text-sm leading-[1.7] text-[#F8FAFC]/65 mb-5">
                        CineVault has been completely updated to demonstrate complex UI architectures and modern React paradigms:
                    </p>

                    {/* Preview Image */}
                    <div className="relative flex justify-center rounded-[14px] border border-white/10 bg-black/50 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)] mb-5 group">
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-surface/70 backdrop-blur-md border border-white/10 text-[10px] font-semibold tracking-[0.8px] uppercase text-white/60 z-10 transition-opacity group-hover:opacity-0">
                            Preview
                        </span>
                        <img
                            src={announcement?.image_url || "https://i.ibb.co/prQmtz5w/announcement-preview-v2-1772319575288.png"}
                            alt="CineVault Preview"
                            className="max-w-full max-h-[300px] object-contain block transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                    </div>

                    {/* Features */}
                    <div className="flex flex-col gap-3 mb-5">
                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-blue-500/15 to-blue-500/5 border border-blue-500/15">
                                🎨
                            </div>
                            <div>
                                <h4 className="text-[13.5px] font-bold text-[#F8FAFC] mb-1">Glassmorphism Aesthetic</h4>
                                <p className="text-[13px] leading-[1.6] text-[#F8FAFC]/65">
                                    Implemented deep layered blurs and a stunning "Premium Midnight" theme for an immersive experience.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-[#4EDCD4]/15 to-[#4EDCD4]/5 border border-[#4EDCD4]/15">
                                ⚡
                            </div>
                            <div>
                                <h4 className="text-[13.5px] font-bold text-[#F8FAFC] mb-1">State Management Mock</h4>
                                <p className="text-[13px] leading-[1.6] text-[#F8FAFC]/65">
                                    Completely mocked state logic to handle navigation without requiring a real backend server.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Changelog Link */}
                    <Link
                        to="/changelog"
                        onClick={onClose}
                        className="inline-flex items-center gap-2 mb-6 px-4 py-2.5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-teal-400/5 border border-blue-500/10 text-blue-400 text-[13px] font-semibold transition-all hover:bg-gradient-to-br hover:from-blue-500/15 hover:to-teal-400/10 hover:border-blue-500/20 hover:-translate-y-px"
                    >
                        View Developer Changelog
                        <ChevronRight size={14} />
                    </Link>
                </div>

                {/* Footer */}
                <div className="px-6 sm:px-9 pb-8 text-center pt-2">
                    <p className="text-[13.5px] text-gray-400">
                        Thank you for viewing the <strong className="text-[#10B981]">CineVault</strong> portfolio demo 🙏
                    </p>
                    <button
                        onClick={onClose}
                        className="mt-6 w-full bg-[#10B981] text-[#111] font-bold py-3.5 rounded-xl hover:bg-[#34D399] transition-colors shadow-lg shadow-[#10B981]/20"
                    >
                        Continue Exploring
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AnnouncementModal;
