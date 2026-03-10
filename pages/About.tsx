import React from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import SEO from '../components/SEO';

const About: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-background min-h-screen pb-safe animate-fade-in">
            <SEO title="About & Legal | CineVault" description="Learn about CineVault, a UI/UX portfolio demonstration project." />
            <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 flex items-center gap-4 md:pt-8 md:px-8 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
                <BackButton className="mt-2" />
                <h1 className="text-xl md:text-2xl font-bold text-white mt-2">About & Legal</h1>
            </div>

            <div className="p-6 md:p-12 max-w-4xl mx-auto space-y-12 text-gray-300 leading-relaxed">
                {/* Section 1 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="bg-primary text-black w-8 h-8 flex items-center justify-center rounded-2xl text-sm font-black">1</span>
                        ABOUT THIS DEMO (NON-COMMERCIAL)
                    </h2>
                    <div className="space-y-4 bg-surface/50 p-6 rounded-2xl border border-white/5">
                        <p>CineVault is a <strong>portfolio demonstration project</strong> created to showcase Front-End engineering, UI/UX design, and modern web development practices.</p>
                        <p>Important details about this project:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong className="text-white">Not For Sale:</strong> This application is strictly for portfolio demonstration and educational purposes. It is not a commercial product.</li>
                            <li><strong className="text-white">Not For Commercial Purpose:</strong> No revenue, subscription, or monetization is generated from this project.</li>
                            <li><strong className="text-white">No Piracy Tolerated:</strong> Distributing unlicensed or copyrighted material is strictly prohibited. This interface is built to showcase layout and features, utilizing sanitized or mock data.</li>
                        </ul>
                        <p className="bg-primary/10 p-4 rounded-xl border border-primary/20 text-primary">In short, CineVault acts as a Front-End showcase to demonstrate complex web architecture, performant video streaming UI, and rich design aesthetics without hosting any real content.</p>
                    </div>
                </section>

                {/* Section 2 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3 text-red-400">
                        <span className="bg-red-500/20 text-red-400 w-8 h-8 flex items-center justify-center rounded-2xl text-sm font-black">2</span>
                        DISCLAIMER
                    </h2>
                    <div className="space-y-4 bg-red-500/5 p-6 rounded-2xl border border-red-500/10">
                        <p>By interacting with this demo, you acknowledge:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong className="text-white">Demo Data Only:</strong> Any media, movie descriptions, and TV show metadata displayed is fetched or mocked for visual structure testing only.</li>
                            <li><strong className="text-white">Mock Functionalities:</strong> Functions like user authentication, bookmarking, and viewing are simulated on the client-side to portray a real-world application's capabilities.</li>
                        </ul>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default About;