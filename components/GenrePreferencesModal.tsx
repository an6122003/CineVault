import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { storageService } from '../services/storageService';
import { CATEGORIES } from '../services/movieService';

interface GenrePreferencesModalProps {
  onClose: () => void;
  onUpdate: () => void;
}

const GenrePreferencesModal: React.FC<GenrePreferencesModalProps> = ({ onClose, onUpdate }) => {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  useEffect(() => {
    const prefs = storageService.getPreferences();
    setSelectedGenres(prefs.likedGenres);
  }, []);

  const toggleGenre = (slug: string) => {
    const newPrefs = storageService.toggleGenrePreference(slug);
    setSelectedGenres(newPrefs.likedGenres);
  };

  const handleClose = () => {
    onUpdate();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={handleClose} />
      
      <div className="bg-surface w-full max-w-md rounded-3xl p-6 relative z-10 border border-white/10 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between mb-4">
           <div>
               <h3 className="text-xl font-bold text-white">Your Interests</h3>
               <p className="text-xs text-gray-400">Select what you love to watch</p>
           </div>
           <button onClick={handleClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-white">
             <X size={20} />
           </button>
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto no-scrollbar mask-gradient-b pb-4">
            {CATEGORIES.map(cat => {
                const isSelected = selectedGenres.includes(cat.slug);
                return (
                    <button
                        key={cat.slug}
                        onClick={() => toggleGenre(cat.slug)}
                        className={`p-3 rounded-xl font-bold text-sm transition-all border flex items-center justify-between group ${isSelected ? 'bg-primary text-black border-primary' : 'bg-white/5 text-gray-400 border-transparent hover:bg-white/10 hover:text-white'}`}
                    >
                        <span>{cat.name}</span>
                        {isSelected && <Check size={16} />}
                    </button>
                );
            })}
        </div>

        <div className="mt-4 pt-4 border-t border-white/5">
            <button onClick={handleClose} className="w-full bg-primary text-black font-bold py-3.5 rounded-xl hover:bg-yellow-400 active:scale-95 transition-all">
                Save Preferences
            </button>
        </div>
      </div>
    </div>
  );
};

export default GenrePreferencesModal;