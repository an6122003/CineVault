import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Film, Star } from 'lucide-react';
import { movieService } from '../services/movieService';
import { MovieBase, CastMember } from '../types';
import Navigation from '../components/Navigation';
import MovieCard from '../components/MovieCard';

const ActorDetail: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const decodedName = decodeURIComponent(name || '');
  
  // Try to get actor data passed from previous screen for immediate image load
  const actorData: CastMember | undefined = location.state?.actor;
  
  const [movies, setMovies] = useState<MovieBase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActorMovies = async () => {
      if (!decodedName) return;
      setLoading(true);
      try {
        // Since the API lacks a specific "get movies by actor" endpoint,
        // we use the search endpoint which typically indexes cast members.
        const data = await movieService.searchMovies(decodedName);
        if (data.data?.items) {
          setMovies(data.data.items);
        }
      } catch (error) {
        console.error("Error fetching actor movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActorMovies();
  }, [decodedName]);

  const profileImage = actorData?.profile_path 
    ? `https://image.tmdb.org/t/p/h632${actorData.profile_path}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(decodedName)}&background=random&size=256&font-size=0.35`;

  return (
    <div className="bg-background min-h-screen">
      <Navigation showTopNav={false} />

      <div className="pb-24 animate-fade-in">
        {/* Mobile Header (Sticky) */}
        <div className="md:hidden sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
          <div className="flex items-center gap-4 mt-2">
             <button onClick={() => navigate(-1)} className="text-white hover:text-primary transition-colors">
               <ArrowLeft size={24} />
             </button>
             <h1 className="text-lg font-bold text-white truncate">{decodedName}</h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-24">
            {/* Actor Profile Header */}
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10 mb-12">
                <div className="relative group shrink-0">
                    <div className="w-32 h-32 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-surface shadow-2xl relative z-10 bg-surface">
                        <img 
                            src={profileImage}
                            alt={decodedName}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {/* Decorative Blur */}
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full transform scale-110 -z-0 opacity-50" />
                </div>

                <div className="text-center md:text-left flex-1 pt-2">
                    <h1 className="text-3xl md:text-6xl font-black text-white mb-3">{decodedName}</h1>
                    {actorData?.original_name && actorData.original_name !== decodedName && (
                        <p className="text-xl text-gray-500 mb-2">{actorData.original_name}</p>
                    )}
                    
                    <div className="flex items-center justify-center md:justify-start gap-4 text-gray-400 text-sm md:text-base mb-6">
                        <span className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full"><Film size={16} className="text-primary"/> {movies.length} Movies</span>
                        {actorData?.known_for_department && (
                            <span className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full"><Star size={16} className="text-primary"/> {actorData.known_for_department}</span>
                        )}
                    </div>
                    
                    <p className="text-gray-500 max-w-2xl leading-relaxed text-sm md:text-lg">
                        Browse movies and series featuring <span className="text-white font-bold">{decodedName}</span>. 
                        Results are fetched from our library based on cast indexing.
                    </p>
                </div>
            </div>

            {/* Filmography Grid */}
            <div className="border-t border-white/5 pt-8">
                <h2 className="text-xl md:text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-primary rounded-full" />
                    Filmography
                </h2>
                
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="aspect-[2/3] bg-surface animate-pulse rounded-2xl"></div>
                    ))}
                    </div>
                ) : (
                    <>
                    {movies.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-4">
                        {movies.map((movie) => (
                            <MovieCard key={movie._id} movie={movie} />
                        ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-surface/30 rounded-2xl border border-dashed border-white/5 flex flex-col items-center">
                            <Film size={48} className="mb-4 opacity-20 text-primary" />
                            <p className="text-gray-400 text-lg font-medium">No movies found in library for this person.</p>
                            <p className="text-gray-600 text-sm mt-1">Try checking back later as our library updates.</p>
                        </div>
                    )}
                    </>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ActorDetail;