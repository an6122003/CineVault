import React from 'react';

export const Shimmer = () => (
    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
);

export const SkeletonCard = () => (
    <div className="shrink-0 w-[110px] md:w-[200px] flex flex-col gap-2">
        <div className="relative aspect-[2/3] bg-white/5 rounded-xl md:rounded-2xl overflow-hidden">
            <Shimmer />
        </div>
        <div className="h-4 w-3/4 bg-white/5 rounded-xl overflow-hidden relative">
            <Shimmer />
        </div>
        <div className="h-4 w-1/2 bg-white/5 rounded-xl overflow-hidden relative">
            <Shimmer />
        </div>
    </div>
);

export const SkeletonHero = () => (
    <div className="relative w-full aspect-[9/16] md:aspect-[21/9] bg-white/5 overflow-hidden">
        <Shimmer />
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-12 space-y-4">
            <div className="h-8 md:h-16 w-1/2 bg-white/10 rounded-2xl overflow-hidden relative">
                <Shimmer />
            </div>
            <div className="h-4 w-1/3 bg-white/10 rounded-xl overflow-hidden relative">
                <Shimmer />
            </div>
            <div className="flex gap-4">
                <div className="h-10 md:h-14 w-32 bg-white/10 rounded-xl overflow-hidden relative">
                    <Shimmer />
                </div>
                <div className="h-10 md:h-14 w-32 bg-white/10 rounded-xl overflow-hidden relative">
                    <Shimmer />
                </div>
            </div>
        </div>
    </div>
);

export const SkeletonRow = ({ title = true }: { title?: boolean }) => (
    <div className="mb-8 md:mb-12">
        {title && (
            <div className="h-7 w-48 bg-white/5 rounded-xl mb-6 overflow-hidden relative">
                <Shimmer />
            </div>
        )}
        <div className="flex gap-4 overflow-hidden px-4 md:px-0">
            {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    </div>
);

export const SkeletonGrid = ({ items = 12 }: { items?: number }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
        {[...Array(items)].map((_, i) => (
            <SkeletonCard key={i} />
        ))}
    </div>
);

export const SkeletonDetail = () => (
    <div className="relative min-h-screen bg-background text-white">
        <div className="relative w-full aspect-[4/5] md:aspect-[21/9] bg-white/5 overflow-hidden">
            <Shimmer />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-12 space-y-6 bg-gradient-to-t from-background to-transparent pt-32">
                <div className="h-8 md:h-16 w-3/4 md:w-1/2 bg-white/10 rounded-2xl overflow-hidden relative">
                    <Shimmer />
                </div>
                <div className="flex gap-3">
                    <div className="h-5 w-24 bg-white/10 rounded-xl overflow-hidden relative">
                        <Shimmer />
                    </div>
                    <div className="h-5 w-24 bg-white/10 rounded-xl overflow-hidden relative">
                        <Shimmer />
                    </div>
                    <div className="h-5 w-24 bg-white/10 rounded-xl overflow-hidden relative">
                        <Shimmer />
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="h-14 w-40 bg-white/10 rounded-2xl overflow-hidden relative">
                        <Shimmer />
                    </div>
                    <div className="h-14 w-14 bg-white/10 rounded-2xl overflow-hidden relative">
                        <Shimmer />
                    </div>
                </div>
            </div>
        </div>
        <div className="p-6 md:px-12 max-w-7xl mx-auto space-y-10">
            {/* Episodes Grid Placeholder */}
            <div className="space-y-4">
                <div className="h-6 w-32 bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2">
                    {[...Array(24)].map((_, i) => (
                        <div key={i} className="h-10 rounded-2xl bg-white/5 relative overflow-hidden"><Shimmer /></div>
                    ))}
                </div>
            </div>

            {/* Storyline Placeholder */}
            <div className="space-y-3">
                <div className="h-6 w-40 bg-white/5 rounded-xl relative overflow-hidden mb-2"><Shimmer /></div>
                <div className="h-4 w-full bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                <div className="h-4 w-full bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                <div className="h-4 w-2/3 bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
            </div>

            {/* Cast Placeholder */}
            <div className="space-y-4">
                <div className="h-6 w-32 bg-white/5 rounded-xl relative overflow-hidden mb-2"><Shimmer /></div>
                <div className="flex gap-4 overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="shrink-0 flex flex-col items-center gap-2">
                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/5 overflow-hidden relative">
                                <Shimmer />
                            </div>
                            <div className="h-3 w-16 bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Crew Placeholder */}
            <div className="space-y-4">
                <div className="h-6 w-32 bg-white/5 rounded-xl relative overflow-hidden mb-2"><Shimmer /></div>
                <div className="flex gap-4 overflow-hidden">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="shrink-0 flex items-center gap-3 bg-white/5 rounded-2xl p-3 w-48 relative overflow-hidden">
                            <Shimmer />
                            <div className="w-10 h-10 rounded-full bg-white/10 shrink-0" />
                            <div className="space-y-1.5 flex-1">
                                <div className="h-3 w-20 bg-white/10 rounded" />
                                <div className="h-2 w-12 bg-white/10 rounded-xl opacity-50" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

export const SkeletonActor = () => (
    <div className="bg-background min-h-screen">
        <div className="pt-[calc(env(safe-area-inset-top)+64px)] md:pt-24 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12 mb-16">
                    <div className="w-32 h-32 md:w-56 md:h-56 rounded-full bg-white/5 overflow-hidden relative shrink-0">
                        <Shimmer />
                    </div>
                    <div className="flex-1 space-y-4 text-center md:text-left pt-4">
                        <div className="h-12 md:h-20 w-3/4 mx-auto md:mx-0 bg-white/10 rounded-xl overflow-hidden relative">
                            <Shimmer />
                        </div>
                        <div className="flex justify-center md:justify-start gap-4">
                            <div className="h-8 w-24 bg-white/5 rounded-full relative overflow-hidden"><Shimmer /></div>
                            <div className="h-8 w-32 bg-white/5 rounded-full relative overflow-hidden"><Shimmer /></div>
                        </div>
                        <div className="space-y-2 max-w-2xl pt-4">
                            <div className="h-4 w-full bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                            <div className="h-4 w-full bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                            <div className="h-4 w-2/3 bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                        </div>
                    </div>
                </div>
                <div className="space-y-6">
                    <div className="h-8 w-48 bg-white/5 rounded-xl relative overflow-hidden"><Shimmer /></div>
                    <SkeletonGrid items={10} />
                </div>
            </div>
        </div>
    </div>
);

export const SkeletonProfile = () => (
    <div className="max-w-4xl mx-auto p-4 md:p-12 space-y-12">
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 pb-12 border-b border-white/5">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-[2.5rem] bg-white/5 overflow-hidden relative">
                <Shimmer />
            </div>
            <div className="flex-1 space-y-4 text-center md:text-left">
                <div className="h-10 w-64 mx-auto md:mx-0 bg-white/10 rounded-xl overflow-hidden relative">
                    <Shimmer />
                </div>
                <div className="h-5 w-48 mx-auto md:mx-0 bg-white/10 rounded-2xl overflow-hidden relative">
                    <Shimmer />
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
                    <div className="h-12 w-32 bg-white/5 rounded-2xl overflow-hidden relative"><Shimmer /></div>
                    <div className="h-12 w-32 bg-white/5 rounded-2xl overflow-hidden relative"><Shimmer /></div>
                </div>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-48 bg-white/5 rounded-[2rem] overflow-hidden relative"><Shimmer /></div>
            <div className="h-48 bg-white/5 rounded-[2rem] overflow-hidden relative"><Shimmer /></div>
        </div>
    </div>
);
