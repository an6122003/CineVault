import React from 'react';
import { Play, X } from 'lucide-react';
import { getImageUrl } from '../services/movieService';
import { WatchHistoryItem } from '../types';
import { Link } from 'react-router-dom';

interface ContinueWatchingCardProps {
  item: WatchHistoryItem;
  onRemove?: (e: React.MouseEvent, movie: WatchHistoryItem) => void;
}

const ContinueWatchingCard: React.FC<ContinueWatchingCardProps> = ({ item, onRemove }) => {
  const progress = (item.timestamp / item.duration) * 100;
  const timeLeft = Math.floor((item.duration - item.timestamp) / 60);

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemove) {
      onRemove(e, item);
    }
  };

  return (
    <Link
      to={`/movie/${item.movie.slug}`}
      onFocus={(e) => {
        e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }}
      className="block relative shrink-0 w-[160px] md:w-[200px] group/card"
    >
      <div className="relative aspect-video rounded-xl overflow-hidden mb-2 bg-surface border border-white/5 shadow-xl transition-transform duration-300 active:scale-95">
        <img
          src={getImageUrl(item.movie.poster_url)}
          alt={item.movie.name}
          className="w-full h-full object-cover opacity-70 group-hover/card:opacity-50 transition-all duration-500 group-hover/card:scale-105"
        />

        {/* Remove Button */}
        <button
          onClick={handleRemove}
          className="absolute top-2 right-2 z-30 p-1.5 bg-surface/70 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:bg-red-500/80 transition-all opacity-100 md:opacity-0 md:group-hover/card:opacity-100 active:scale-90"
          title="Remove from history"
        >
          <X size={14} />
        </button>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-primary/90 p-2 md:p-3 rounded-full shadow-lg shadow-black/50 transform scale-90 group-hover/card:scale-110 transition-transform duration-300">
            <Play size={16} fill="black" className="text-black ml-0.5" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
          <div
            className="h-full bg-primary shadow-[0_0_5px_#10B981] transition-all duration-700"
            style={{ width: `${Math.max(2, progress)}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col px-0.5">
        <h3 className="text-white text-[11px] md:text-sm font-bold truncate group-hover/card:text-primary transition-colors">{item.movie.name}</h3>
        <p className="text-gray-500 text-[10px] font-medium flex items-center gap-1 mt-0.5">
          <span className="text-primary/90">{item.episode.name}</span>
          <span className="opacity-20">•</span>
          <span>{timeLeft}m left</span>
        </p>
      </div>
    </Link>
  );
};

export default ContinueWatchingCard;