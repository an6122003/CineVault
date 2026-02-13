import React, { useState, useEffect } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { storageService } from '../services/storageService';
import { Playlist, MovieBase } from '../types';

interface AddToPlaylistModalProps {
  movie: MovieBase;
  onClose: () => void;
}

const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({ movie, onClose }) => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    setPlaylists(storageService.getPlaylists());
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      const newPl = storageService.createPlaylist(newPlaylistName);
      storageService.addToPlaylist(newPl.id, movie);
      onClose();
    }
  };

  const handleSelect = (id: string) => {
    storageService.addToPlaylist(id, movie);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-surface w-full max-w-sm rounded-3xl p-6 relative z-10 border border-white/10 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X size={20} />
        </button>
        
        <h3 className="text-lg font-bold text-white mb-1">Add to Playlist</h3>
        <p className="text-xs text-gray-400 mb-6 truncate">Adding: <span className="text-primary">{movie.name}</span></p>

        <div className="space-y-3 max-h-[50vh] overflow-y-auto no-scrollbar mb-4">
          {playlists.map(pl => {
            const hasMovie = pl.movies.some(m => m.slug === movie.slug);
            return (
              <button 
                key={pl.id}
                onClick={() => handleSelect(pl.id)}
                disabled={hasMovie}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left group"
              >
                <div className="flex flex-col">
                   <span className="font-semibold text-white">{pl.name}</span>
                   <span className="text-xs text-gray-500">{pl.movies.length} items</span>
                </div>
                {hasMovie && <Check size={16} className="text-primary" />}
              </button>
            );
          })}
          
          {playlists.length === 0 && !showCreate && (
             <div className="text-center text-gray-500 py-4 text-sm">
               No playlists found. Create one!
             </div>
          )}
        </div>

        {showCreate ? (
          <form onSubmit={handleCreate} className="mt-2">
            <input 
              autoFocus
              type="text" 
              placeholder="Playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="w-full bg-black/20 text-white px-4 py-3 rounded-xl outline-none border border-primary/50 mb-3 text-sm"
            />
            <button 
              type="submit"
              disabled={!newPlaylistName.trim()}
              className="w-full bg-primary text-black font-bold py-3 rounded-xl text-sm"
            >
              Create & Add
            </button>
          </form>
        ) : (
          <button 
            onClick={() => setShowCreate(true)}
            className="w-full flex items-center justify-center gap-2 text-primary font-semibold py-3 border border-primary/20 rounded-xl hover:bg-primary/10 transition-colors text-sm"
          >
            <Plus size={18} />
            Create New Playlist
          </button>
        )}
      </div>
    </div>
  );
};

export default AddToPlaylistModal;
