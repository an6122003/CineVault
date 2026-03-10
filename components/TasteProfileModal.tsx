import React, { useState } from 'react';
import { CATEGORIES } from '../services/movieService';
import { storageService } from '../services/storageService';
import { Check, ChevronRight, X } from 'lucide-react';

interface TasteProfileModalProps {
    onComplete: () => void;
}

const TasteProfileModal: React.FC<TasteProfileModalProps> = ({ onComplete }) => {
    const [selectedGenres, setSelectedGenres] = useState<string[]>(() => {
        return storageService.getPreferences().likedGenres || [];
    });

    const toggleGenre = (slug: string) => {
        if (selectedGenres.includes(slug)) {
            setSelectedGenres(selectedGenres.filter(g => g !== slug));
        } else {
            if (selectedGenres.length < 5) {
                setSelectedGenres([...selectedGenres, slug]);
            }
        }
    };

    const handleFinish = () => {
        const prefs = storageService.getPreferences();
        prefs.likedGenres = selectedGenres;
        storageService.savePreferences(prefs);
        localStorage.setItem('hasCompletedOnboarding', 'true');
        onComplete();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in p-4 sm:p-8">
            <div className="bg-background w-full max-w-2xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh] relative">
                <button
                    onClick={onComplete}
                    className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors z-10"
                >
                    <X size={24} />
                </button>
                <div className="p-8 text-center border-b border-white/5 bg-[#1a1a1a]">
                    <h2 className="text-3xl font-black text-white mb-2">What do you like?</h2>
                    <p className="text-gray-400">Select up to 5 genres to personalize your experience.</p>
                </div>

                <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {CATEGORIES.map(cat => {
                            const isSelected = selectedGenres.includes(cat.slug);
                            return (
                                <button
                                    key={cat.slug}
                                    onClick={() => toggleGenre(cat.slug)}
                                    className={`relative p-4 rounded-xl border-2 text-left transition-all duration-300 ${isSelected ? 'border-primary bg-primary/10 scale-105' : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20'}`}
                                >
                                    <span className={`block text-sm font-bold ${isSelected ? 'text-primary' : 'text-gray-300'}`}>{cat.name}</span>
                                    {isSelected && (
                                        <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-black">
                                            <Check size={12} strokeWidth={3} />
                                        </div>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="p-6 bg-[#1a1a1a] border-t border-white/5 flex justify-between items-center">
                    <span className="text-sm text-gray-400 font-bold">{selectedGenres.length} / 5 selected</span>
                    <button
                        onClick={handleFinish}
                        disabled={selectedGenres.length === 0}
                        className={`flex items-center gap-2 px-8 py-4 rounded-xl font-black transition-all ${selectedGenres.length > 0 ? 'bg-primary text-black hover:bg-yellow-400 hover:scale-105 shadow-xl shadow-primary/20' : 'bg-white/10 text-gray-500 cursor-not-allowed'}`}
                    >
                        Start Watching <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TasteProfileModal;
