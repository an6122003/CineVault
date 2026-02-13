import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader } from 'lucide-react';
import { movieService, CATEGORIES, getImageUrl } from '../services/movieService';
import { MovieBase } from '../types';
import Navigation from '../components/Navigation';
import MovieCard from '../components/MovieCard';
import Footer from '../components/Footer';

const Category: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  
  // State
  const [movies, setMovies] = useState<MovieBase[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true); // Initial load
  const [loadingMore, setLoadingMore] = useState(false); // Pagination load
  const [hasMore, setHasMore] = useState(true);
  
  const observerTarget = useRef<HTMLDivElement>(null);

  // Constants
  const COUNTRIES = ['han-quoc', 'trung-quoc', 'au-my', 'nhat-ban', 'thai-lan', 'an-do', 'viet-nam'];
  const COUNTRY_NAMES: Record<string, string> = {
    'han-quoc': 'Hàn Quốc',
    'trung-quoc': 'Trung Quốc',
    'au-my': 'Âu Mỹ',
    'nhat-ban': 'Nhật Bản',
    'thai-lan': 'Thái Lan',
    'an-do': 'Ấn Độ',
    'viet-nam': 'Việt Nam'
  };

  // Resolve name
  let categoryName = CATEGORIES.find(c => c.slug === slug)?.name;
  if (!categoryName) {
    if (slug === 'phim-le') categoryName = "Phim Lẻ";
    else if (slug === 'phim-bo') categoryName = "Phim Bộ";
    else if (slug && COUNTRY_NAMES[slug]) categoryName = COUNTRY_NAMES[slug];
    else categoryName = slug;
  }

  // 1. Initial Load (Reset on slug change)
  useEffect(() => {
    const fetchInitial = async () => {
      if (!slug) return;
      setLoading(true);
      setMovies([]);
      setPage(1);
      setHasMore(true);
      
      const isCountry = COUNTRIES.includes(slug);

      try {
        const data = isCountry 
           ? await movieService.getMoviesByCountry(slug, 1)
           : await movieService.getMoviesByCategory(slug, 1);

        if (data.data?.items) {
          setMovies(data.data.items);
          
          // Check pagination
          const pagination = data.data.params?.pagination;
          if (pagination) {
            setHasMore((pagination.currentPage || 1) < (pagination.totalPages || 1));
          } else {
             // Fallback if API doesn't return standard pagination
             setHasMore(data.data.items.length > 0); 
          }
        }
      } catch (error) {
        console.error("Error fetching category:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, [slug]);

  // 2. Load More Function
  const loadMore = async () => {
     if (!slug || loading || loadingMore || !hasMore) return;
     
     setLoadingMore(true);
     const nextPage = page + 1;
     const isCountry = COUNTRIES.includes(slug);
     
     try {
        const data = isCountry 
           ? await movieService.getMoviesByCountry(slug, nextPage)
           : await movieService.getMoviesByCategory(slug, nextPage);

        if (data.data?.items && data.data.items.length > 0) {
           setMovies(prev => {
              // Simple de-dupe just in case
              const newItems = data.data.items.filter(newItem => !prev.some(existing => existing._id === newItem._id));
              return [...prev, ...newItems];
           });
           setPage(nextPage);
           
           const pagination = data.data.params?.pagination;
           if (pagination) {
             setHasMore((pagination.currentPage || nextPage) < (pagination.totalPages || 100));
           } else {
             setHasMore(true); // Assuming more if we got items
           }
        } else {
           setHasMore(false);
        }
     } catch (e) {
        console.error("Failed to load more", e);
        setHasMore(false);
     } finally {
        setLoadingMore(false);
     }
  };

  // 3. Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          loadMore();
        }
      },
      { threshold: 0.5, rootMargin: '100px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
         observer.unobserve(observerTarget.current);
      }
      observer.disconnect();
    };
  }, [hasMore, loading, loadingMore, slug, page]); 

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <Navigation showTopNav={false} />

      <div className="flex-1 pb-24 md:pt-24 animate-fade-in">
        {/* Mobile Header (Sticky) */}
        <div className="md:hidden sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
          <div className="flex items-center gap-4 mt-2">
             <Link to="/" className="text-white hover:text-primary transition-colors">
               <ArrowLeft size={24} />
             </Link>
             <h1 className="text-xl font-bold text-white capitalize">{categoryName}</h1>
          </div>
        </div>

        {/* Desktop Header (Static, inside content flow) */}
        <div className="hidden md:block max-w-7xl mx-auto px-8 mb-8">
           <h1 className="text-4xl font-black text-white capitalize border-l-8 border-primary pl-6">{categoryName}</h1>
        </div>

        <div className="p-4 md:px-8 max-w-7xl mx-auto">
          {loading ? (
             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
               {[...Array(10)].map((_, i) => (
                 <div key={i} className="aspect-[2/3] bg-surface animate-pulse rounded-2xl"></div>
               ))}
             </div>
          ) : (
            <>
              {movies.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                  {movies.map((movie) => (
                    <MovieCard key={movie._id} movie={movie} />
                  ))}
                </div>
              ) : (
                 <div className="text-center py-20">
                   <p className="text-gray-500 text-lg">No movies found in this category.</p>
                 </div>
              )}
              
              {/* Load More Sentinel & Spinner */}
              {hasMore && movies.length > 0 && (
                <div 
                   ref={observerTarget} 
                   className="w-full py-10 flex justify-center items-center"
                >
                   {loadingMore && (
                     <div className="flex flex-col items-center gap-2">
                       <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                     </div>
                   )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Category;