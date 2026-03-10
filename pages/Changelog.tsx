import React from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import { Sparkles, Bug, Rocket, Wrench } from 'lucide-react';

const Changelog: React.FC = () => {
    const navigate = useNavigate();

    const versions = [
        {
            version: 'v1.3.0',
            date: 'March 2026',
            tag: 'Latest',
            changes: [
                { type: 'feat', text: 'Implement SEO Optimization Engine with dynamic meta tags, JSON-LD Schema, and OG tags', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Introduce Node.js Bot-Detection SSR Pre-rendering for instant search engine indexing', icon: <Rocket size={16} className="text-green-400" /> },
                { type: 'feat', text: 'Dynamic Router hybrid architecture (BrowserRouter for Web, HashRouter for Mobile App)', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Enhanced search discoverability with robots.txt, optimized sitemap, and rich SEO keywords', icon: <Sparkles size={16} className="text-primary" /> },
            ]
        },
        {
            version: 'v1.2.1',
            date: 'March 2026',
            tag: '',
            changes: [
                { type: 'fix', text: 'Fix announcement images being cropped on home popup and profile page', icon: <Bug size={16} className="text-red-400" /> },
                { type: 'feat', text: 'Add ability to click outside to close the announcement popup', icon: <Sparkles size={16} className="text-primary" /> },
            ]
        },
        {
            version: 'v1.2.0',
            date: 'March 2026',
            changes: [
                { type: 'feat', text: 'Enhance streaming UX, refine video player, and unify onboarding flow', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Implement dub server selection and movie badges', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Enhance UI/UX with smooth navigation transitions and high-fidelity skeletons', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'fix', text: 'Resolve merge conflicts in Detail.tsx and fix currentEpisodes logic', icon: <Bug size={16} className="text-red-400" /> },
            ]
        },
        {
            version: 'v1.0.2',
            date: 'February 2026',
            changes: [
                { type: 'feat', text: 'Introduce user profile page with watch history, watchlist, playlists, and preferences', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Add remove button for individual history items', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Update search page UI and persist search data to DB', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'feat', text: 'Add Navigation Button to all pages', icon: <Sparkles size={16} className="text-primary" /> },
                { type: 'fix', text: 'Fix bug HUD not showing when touching mobile UI', icon: <Bug size={16} className="text-red-400" /> },
                { type: 'fix', text: 'Fix app not scrolling to top when switching pages', icon: <Bug size={16} className="text-red-400" /> },
            ]
        },
        {
            version: 'v1.0.1',
            date: 'February 2026',
            changes: [
                { type: 'chore', text: 'Streamline server file resolution logic and simplify search paths', icon: <Wrench size={16} className="text-gray-400" /> },
                { type: 'chore', text: 'Add version headers and bump sw cache to force update', icon: <Wrench size={16} className="text-gray-400" /> },
                { type: 'feat', text: 'Add GitHub Actions workflow for Cloud Run deployment', icon: <Rocket size={16} className="text-green-400" /> },
                { type: 'chore', text: 'Remove old logo references and update service worker cache', icon: <Wrench size={16} className="text-gray-400" /> },
            ]
        },
        {
            version: 'v1.0.0',
            date: 'February 2026',
            changes: [
                { type: 'feat', text: 'Introduce core application pages, movie display components, and local storage', icon: <Rocket size={16} className="text-green-400" /> },
                { type: 'feat', text: 'Initial release with splash screen and core UI assets', icon: <Rocket size={16} className="text-green-400" /> },
                { type: 'feat', text: 'Add complete CI/CD setup with GitHub Actions', icon: <Rocket size={16} className="text-green-400" /> },
            ]
        }
    ];

    return (
        <div className="bg-background min-h-screen pb-safe animate-fade-in">
            <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 flex items-center gap-4 md:pt-8 md:px-8 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
                <BackButton className="mt-2" />
                <h1 className="text-xl md:text-2xl font-bold text-white mt-2">Lịch sử cập nhật</h1>
            </div>

            <div className="p-6 md:p-12 max-w-3xl mx-auto space-y-8">
                {versions.map((v, i) => (
                    <div key={i} className="relative pl-8 md:pl-0">
                        {/* Desktop Timeline Line */}
                        <div className="hidden md:block absolute left-[120px] top-2 bottom-[-32px] w-px bg-white/10 last:bottom-0" />

                        {/* Mobile Timeline Line */}
                        <div className="md:hidden absolute left-3 top-2 bottom-[-32px] w-px bg-white/10 last:bottom-0" />

                        <div className="md:flex gap-8 relative">
                            {/* Desktop Date & Version */}
                            <div className="hidden md:block w-[100px] shrink-0 text-right pt-1">
                                <div className="text-sm font-bold text-white">{v.version}</div>
                                <div className="text-xs text-gray-500 mt-1">{v.date}</div>
                            </div>

                            {/* Timeline Node */}
                            <div className="absolute left-[-25px] md:static md:w-auto shrink-0 flex justify-center pt-1.5 md:pt-1">
                                <div className="w-3 h-3 rounded-full bg-primary border-4 border-background shadow-[0_0_10px_rgba(243,211,96,0.5)] z-10" />
                            </div>

                            {/* Content Card */}
                            <div className="flex-1 bg-surface/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                                {/* Mobile Date & Version */}
                                <div className="md:hidden mb-4 border-b border-white/5 pb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-white">{v.version}</span>
                                        {v.tag && <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{v.tag}</span>}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">{v.date}</div>
                                </div>

                                {/* Desktop Tag */}
                                {v.tag && (
                                    <div className="hidden md:inline-block mb-3 bg-primary/20 text-primary px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider">
                                        {v.tag}
                                    </div>
                                )}

                                <ul className="space-y-4">
                                    {v.changes.map((change, j) => (
                                        <li key={j} className="flex gap-3 text-sm text-gray-300">
                                            <div className="mt-0.5 shrink-0 bg-white/5 w-6 h-6 rounded-lg flex items-center justify-center">
                                                {change.icon}
                                            </div>
                                            <span className="leading-relaxed pt-0.5">{change.text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Changelog;
