import { MovieListResponse, CategoryResponse, MovieDetailResponse, MovieBase, MoviePeopleResponse, IntroDataResponse } from '../types';
import { storageService } from './storageService';

// API Configurations
const API_CONFIG = {
  phimapi: {
    baseUrl: 'https://phimapi.com',
    imageProxy: 'https://phimapi.com/image.php?url=',
    hasImageProxy: true,
    defaultImageCdn: ''
  },
  ophim: {
    baseUrl: 'https://ophim1.com', // Primary node for ophim17.cc
    imageProxy: '', // Ophim usually serves direct CDN links
    hasImageProxy: false,
    defaultImageCdn: 'https://img.ophim1.com/uploads/movies/'
  }
};

// Cache Configuration
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
const apiCache = new Map<string, { data: any; timestamp: number }>();

const getProvider = () => {
  const settings = storageService.getSettings();
  return API_CONFIG[settings.dataSource] || API_CONFIG.phimapi;
};

const fetchWithCache = async (endpoint: string) => {
  const provider = getProvider();
  const url = `${provider.baseUrl}${endpoint}`;
  const now = Date.now();
  
  if (apiCache.has(url)) {
    const cached = apiCache.get(url)!;
    if (now - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    } else {
      apiCache.delete(url);
    }
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Fetch failed for ${url}`);
    const json = await response.json();
    
    // Store in cache
    apiCache.set(url, { data: json, timestamp: now });
    return json;
  } catch (err) {
    console.error(`API Error (${provider.baseUrl}):`, err);
    throw err;
  }
};

// Helper to construct image URLs
export const getImageUrl = (url: string) => {
  if (!url) return 'https://picsum.photos/300/450?blur=5';
  
  // If it's already a full URL
  if (url.startsWith('http')) {
     const provider = getProvider();
     // PhimApi often requires a proxy for hotlinking images
     if (provider.hasImageProxy && url.includes('phimimg.com')) {
         return `${provider.imageProxy}${url}`;
     }
     return url;
  }
  
  // Fallback for relative URLs that weren't normalized (shouldn't happen often)
  const provider = getProvider();
  if (provider.defaultImageCdn) {
      let base = provider.defaultImageCdn;
      if (!base.endsWith('/')) base += '/';
      
      // Remove leading slash
      let path = url.startsWith('/') ? url.slice(1) : url;
      
      // Aggressive check for 'uploads/movies/' duplication for Ophim
      if (base.includes('uploads/movies/')) {
         // Remove all occurrences of uploads/movies/ from the start of path
         path = path.replace(/^(uploads\/movies\/)+/g, '');
      }

      return `${base}${path}`;
  }
  
  if (provider.hasImageProxy) {
      return `${provider.imageProxy}${url}`;
  }
  
  return url;
};

// Helper to normalize data with CDN domain from different providers
const normalizeData = (data: any) => {
  if (!data) return { status: false, items: [] };

  const provider = getProvider();
  const isOphim = provider.baseUrl.includes('ophim');
  
  // Extract CDN Domain
  // Ophim V1 API puts it in data.APP_DOMAIN_CDN_IMAGE or data.data.APP_DOMAIN_CDN_IMAGE
  // Ophim List API puts it in pathImage
  let cdnDomain = data.pathImage || data.APP_DOMAIN_CDN_IMAGE || data.data?.APP_DOMAIN_CDN_IMAGE || provider.defaultImageCdn;
  
  // Force default CDN for Ophim if the API returns a generic domain without the uploads path
  // This fixes the issue where v1/api returns "https://img.ophim1.com/" but images are in "uploads/movies/"
  if (isOphim && cdnDomain && !cdnDomain.includes('uploads/movies') && provider.defaultImageCdn.includes('uploads/movies')) {
      cdnDomain = provider.defaultImageCdn;
  }

  // Ensure cdnDomain ends with slash if it exists
  if (cdnDomain && !cdnDomain.endsWith('/')) {
      cdnDomain += '/';
  }
  
  const fixUrl = (url: string) => {
      if (!url) return '';
      if (url.startsWith('http')) return url;
      
      if (!cdnDomain) return url; 

      // Strip leading slash from the path
      let cleanPath = url.startsWith('/') ? url.slice(1) : url;

      // Robustly remove 'uploads/movies/' from the start of the path if the CDN already includes it
      // This handles cases where API returns "uploads/movies/img.jpg" AND CDN is ".../uploads/movies/"
      if (cdnDomain.includes('/uploads/movies/')) {
          cleanPath = cleanPath.replace(/^(uploads\/movies\/)+/g, '');
      }

      const fullUrl = `${cdnDomain}${cleanPath}`;
      
      // Final sanity check for double slashes (e.g. domain.com//path)
      return fullUrl.replace(/([^:]\/)\/+/g, '$1');
  };

  const processItems = (items: any[]) => {
    if (!Array.isArray(items)) return [];
    return items.map((m: any) => ({
      ...m,
      poster_url: fixUrl(m.poster_url),
      thumb_url: fixUrl(m.thumb_url),
    }));
  };

  try {
      if (data?.items) {
        data.items = processItems(data.items);
      } else if (data?.data?.items) {
        data.data.items = processItems(data.data.items);
      }
      
      if (data?.movie) {
         // Detail response
         data.movie.poster_url = fixUrl(data.movie.poster_url);
         data.movie.thumb_url = fixUrl(data.movie.thumb_url);
      }
  } catch (e) {
      console.error("Error normalizing data:", e);
  }
  
  return data;
};

export const movieService = {
  getFeaturedMovies: async (): Promise<MovieListResponse> => {
    try {
        const json = await fetchWithCache(`/danh-sach/phim-moi-cap-nhat?page=1`);
        return normalizeData(json);
    } catch (e) {
        console.error("getFeaturedMovies failed", e);
        return { status: false, items: [] };
    }
  },

  getMoviesByCountry: async (slug: string, page: number = 1, limit: number = 10): Promise<CategoryResponse> => {
    try {
        // Ophim/PhimApi structure: /v1/api/quoc-gia/{slug}
        const json = await fetchWithCache(`/v1/api/quoc-gia/${slug}?page=${page}&limit=${limit}`);
        return normalizeData(json);
    } catch (e) {
        return { status: false, data: { items: [], params: { pagination: { totalItems: 0, totalItemsPerPage: 0, currentPage: 1 } } } };
    }
  },

  getMoviesByCategory: async (slug: string, page: number = 1, limit: number = 24): Promise<CategoryResponse> => {
    try {
        const isList = ['phim-le', 'phim-bo', 'hoat-hinh', 'tv-shows'].includes(slug);
        const endpoint = isList ? 'danh-sach' : 'the-loai';
        const json = await fetchWithCache(`/v1/api/${endpoint}/${slug}?page=${page}&limit=${limit}`);
        return normalizeData(json);
    } catch (e) {
        return { status: false, data: { items: [], params: { pagination: { totalItems: 0, totalItemsPerPage: 0, currentPage: 1 } } } };
    }
  },

  getMovieDetail: async (slug: string): Promise<MovieDetailResponse> => {
    try {
        const json = await fetchWithCache(`/phim/${slug}`);
        return normalizeData(json); 
    } catch (e) {
        // Return a safe error object to avoid crash
        throw e;
    }
  },

  getMoviePeople: async (slug: string): Promise<MoviePeopleResponse> => {
    try {
        const response = await fetch(`https://ophim1.com/v1/api/phim/${slug}/peoples`);
        if (!response.ok) return { success: false };
        const data = await response.json();
        return data;
    } catch (e) {
        console.warn("Failed to fetch movie people", e);
        return { success: false };
    }
  },

  searchMovies: async (query: string): Promise<CategoryResponse> => {
    try {
        const encodedQuery = encodeURIComponent(query);
        const response = await fetch(`${getProvider().baseUrl}/v1/api/tim-kiem?keyword=${encodedQuery}`);
        if (!response.ok) throw new Error('Failed to search movies');
        const json = await response.json();
        return normalizeData(json);
    } catch (e) {
        return { status: false, data: { items: [] } };
    }
  },

  getIntroTimestamps: async (tmdbId: string | number | undefined | null, imdbId: string | undefined | null, season?: number, episode?: number): Promise<IntroDataResponse | null> => {
    try {
      const url = new URL('https://api.theintrodb.org/v1/media');
      
      if (tmdbId) {
        url.searchParams.append('tmdb_id', String(tmdbId));
      } else if (imdbId) {
        url.searchParams.append('imdb_id', String(imdbId));
      } else {
        console.warn("[IntroDB] Skipped: No TMDB ID or IMDB ID provided.");
        return null;
      }

      if (season) url.searchParams.append('season', String(season));
      if (episode) url.searchParams.append('episode', String(episode));

      console.log(`[IntroDB] Fetching: ${url.toString()}`);

      const response = await fetch(url.toString());
      
      if (!response.ok) {
          console.warn(`[IntroDB] Status: ${response.status} ${response.statusText} for URL: ${url.toString()}`);
          return null;
      }
      
      const data = await response.json();
      console.log(`[IntroDB] Data found:`, data);
      return data;
    } catch (e) {
      console.error(`[IntroDB] Request Exception:`, e);
      return null;
    }
  }
};

export const CATEGORIES = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Tâm Lý', slug: 'tam-ly' },
  { name: 'Hình Sự', slug: 'hinh-su' },
  { name: 'Chiến Tranh', slug: 'chien-tranh' },
  { name: 'Thể Thao', slug: 'the-thao' },
  { name: 'Võ Thuật', slug: 'vo-thuat' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { name: 'Khoa Học', slug: 'khoa-hoc' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Âm Nhạc', slug: 'am-nhac' },
  { name: 'Thần Thoại', slug: 'than-thoai' },
  { name: 'Tài Liệu', slug: 'tai-lieu' },
  { name: 'Gia Đình', slug: 'gia-dinh' },
  { name: 'Chính Kịch', slug: 'chinh-kich' },
  { name: 'Bí Ẩn', slug: 'bi-an' },
  { name: 'Học Đường', slug: 'hoc-duong' },
  { name: 'Kinh Điển', slug: 'kinh-dien' },
  { name: 'Hoạt Hình', slug: 'hoat-hinh' },
];