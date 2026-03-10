import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import { getImageUrl } from '../services/movieService';
import { MovieBase } from '../types';

interface MovieCardProps {
  movie: MovieBase;
  className?: string;
  onRemove?: (e: React.MouseEvent, movie: MovieBase) => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, className = '', onRemove }) => {
  // Determine initial source: Prefer poster, but if empty, use thumb immediately.
  const getInitialImage = () => {
    if (movie.poster_url && movie.poster_url.trim() !== '') return getImageUrl(movie.poster_url);
    if (movie.thumb_url && movie.thumb_url.trim() !== '') return getImageUrl(movie.thumb_url);
    return 'https://picsum.photos/300/450?grayscale';
  };

  const [imgSrc, setImgSrc] = useState(getInitialImage());

  // Update image if movie prop changes (e.g. recycling components in lists)
  useEffect(() => {
    setImgSrc(getInitialImage());
  }, [movie.poster_url, movie.thumb_url]);

  const handleError = () => {
    const thumb = getImageUrl(movie.thumb_url);
    // If we are currently not displaying the thumbnail, try the thumbnail
    if (imgSrc !== thumb && movie.thumb_url) {
      setImgSrc(thumb);
    } else {
      // If we are already on thumbnail or thumb is missing, fallback to placeholder
      setImgSrc('https://picsum.photos/300/450?grayscale');
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemove) onRemove(e, movie);
  };

  return (
    <Link
      to={`/movie/${movie.slug}`}
      onFocus={(e) => {
        e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }}
      className={`block relative group/card w-full ${className}`}
    >
      <div className="relative aspect-[2/3] rounded-xl md:rounded-2xl overflow-hidden mb-2 bg-surface border border-white/5 transition-all duration-300 shadow-lg group-hover/card:shadow-primary/20 group-hover/card:border-primary/50">
        <img
          src={imgSrc}
          alt={movie.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-110"
          loading="lazy"
          onError={handleError}
        />
        <div className="absolute inset-0 bg-black/5 group-hover/card:bg-black/40 transition-colors" />

        {/* Remove Button */}
        {onRemove && (
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 z-30 p-1.5 bg-surface/70 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:bg-red-500/80 transition-all opacity-100 md:opacity-0 md:group-hover/card:opacity-100 active:scale-90 shadow-md"
            title="Remove from history"
          >
            <X size={14} />
          </button>
        )}

        {/* Badges */}
        <div className="absolute top-1.5 left-1.5 flex flex-col gap-1 pointer-events-none">
          <div className="bg-primary text-black text-[9px] md:text-[10px] font-black px-1.5 py-0.5 rounded-xl shadow-md uppercase">
            {movie.quality || 'HD'}
          </div>
          {(movie.lang?.toLowerCase().includes('thuyết minh') || movie.lang?.toLowerCase().includes('dub')) && (
            <div className="bg-[#E50914] text-white text-[9px] md:text-[10px] font-black px-1.5 py-0.5 rounded-xl shadow-md uppercase border border-white/10">
              TM
            </div>
          )}
        </div>

        {/* Play Icon Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all duration-300 scale-50 group-hover/card:scale-100">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/90 rounded-full flex items-center justify-center shadow-lg shadow-black/50">
            <Play className="text-black fill-black ml-1" size={20} />
          </div>
        </div>
      </div>
      <h3 className="text-white text-xs md:text-sm font-bold truncate group-hover/card:text-primary transition-colors leading-tight px-0.5">{movie.name}</h3>
      <p className="text-gray-500 text-[10px] md:text-xs truncate font-medium mt-0.5 px-0.5">{movie.origin_name}</p>
    </Link>
  );
};

export default MovieCard;