import React, { useEffect, useState, useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';
import { MovieBase } from '../types';

interface MovieRowProps {
  title: string;
  fetcher?: () => Promise<{ status: boolean; data?: { items: MovieBase[] }; items?: MovieBase[] }>;
  movies?: MovieBase[]; // Allow passing movies directly
  linkTo?: string;
  isRanked?: boolean;
  headerAction?: React.ReactNode;
  subtitle?: string;
}

const MovieRow: React.FC<MovieRowProps> = ({ title, fetcher, movies: propMovies, linkTo, isRanked = false, headerAction, subtitle }) => {
  const [movies, setMovies] = useState<MovieBase[]>(propMovies || []);
  const [loading, setLoading] = useState(!propMovies);
  const rowRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Update movies if prop changes
  useEffect(() => {
    if (propMovies) {
        setMovies(propMovies);
        setLoading(false);
    }
  }, [propMovies]);

  useEffect(() => {
    if (!fetcher || propMovies) return;
    
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetcher();
        const items = response.items || response.data?.items || [];
        setMovies(items);
      } catch (err) {
        console.error(`Failed to load row: ${title}`, err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetcher, title, propMovies]);

  const updateScrollButtons = () => {
    if (rowRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.8;
      rowRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  };

  if (!loading && movies.length === 0) return null;

  const displayTitle = title === "Top 10 Trending" ? "Top Trending" : title;

  return (
    <section 
      className="mb-6 md:mb-12 relative group/row" 
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <div className="flex flex-col justify-center">
            <div className="flex items-center gap-3">
                <h2 className="text-base md:text-2xl font-bold text-white flex items-center gap-2 border-l-4 border-primary pl-3 md:pl-4">
                {displayTitle}
                </h2>
                {headerAction && (
                    <div className="flex items-center">{headerAction}</div>
                )}
            </div>
            {subtitle && (
                <p className="text-xs text-gray-400 pl-4 md:pl-5 mt-1">{subtitle}</p>
            )}
        </div>
        
        {linkTo && (
          <Link to={linkTo} className="text-primary text-[10px] md:text-sm font-bold flex items-center gap-1 hover:text-white transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="relative">
        {/* Left Arrow (Desktop Only) */}
        {canScrollLeft && (
          <button 
            onClick={() => scroll('left')}
            className={`hidden md:flex absolute -left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-20 bg-black/60 hover:bg-black/80 items-center justify-center text-white transition-all duration-300 rounded-xl border border-white/5 opacity-0 group-hover/row:opacity-100 backdrop-blur-md`}
          >
            <ChevronLeft size={40} />
          </button>
        )}

        <div 
          ref={rowRef}
          onScroll={updateScrollButtons}
          className="flex flex-nowrap overflow-x-auto pb-2 md:pb-4 no-scrollbar scroll-touch gap-3.5 items-start scroll-smooth"
        >
          {loading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="shrink-0 w-[110px] md:w-[200px] aspect-[2/3] bg-surface/50 animate-pulse rounded-xl md:rounded-2xl" />
            ))
          ) : (
            movies.map((movie, index) => {
              if (isRanked) {
                return (
                  <div key={movie._id} className="relative shrink-0 w-[120px] md:w-[200px] group/rank">
                    <MovieCard movie={movie} />
                    <div className="absolute top-0 left-0 w-full aspect-[2/3] pointer-events-none overflow-visible">
                        <span 
                          className="absolute -bottom-2 -left-4 text-[70px] md:text-[120px] font-black leading-none tracking-tighter text-[#121212] select-none z-20 drop-shadow-xl"
                          style={{ 
                            WebkitTextStroke: '1.5px #F3D360',
                            textShadow: '3px 3px 0px rgba(0,0,0,0.5)'
                          }}
                        >
                          {index + 1}
                        </span>
                    </div>
                  </div>
                );
              }

              return (
                <div key={movie._id} className="shrink-0 w-[110px] md:w-[200px]">
                  <MovieCard movie={movie} />
                </div>
              );
            })
          )}
        </div>

        {/* Right Arrow (Desktop Only) */}
        {canScrollRight && (
          <button 
            onClick={() => scroll('right')}
            className={`hidden md:flex absolute -right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-20 bg-black/60 hover:bg-black/80 items-center justify-center text-white transition-all duration-300 rounded-xl border border-white/5 opacity-0 group-hover/row:opacity-100 backdrop-blur-md`}
          >
            <ChevronRight size={40} />
          </button>
        )}
      </div>
    </section>
  );
};

export default MovieRow;