
export interface MovieBase {
  _id: string;
  name: string;
  slug: string;
  origin_name: string;
  thumb_url: string;
  poster_url: string;
  year: number;
  quality?: string;
  lang?: string;
  category?: { id: string; name: string; slug: string }[]; // Added optional category for Base
}

export interface TmdbData {
  type: string | null;
  id: string | null;
  season: number | null;
  vote_average: number;
  vote_count: number;
}

export interface ImdbData {
  id: string | null;
}

export interface MovieDetail extends MovieBase {
  content: string;
  type: string;
  status: string;
  is_copyright: boolean;
  sub_docquyen: boolean;
  chieurap: boolean;
  trailer_url: string;
  time: string;
  episode_current: string;
  episode_total: string;
  quality: string;
  lang: string;
  notify: string;
  showtimes: string;
  view: number;
  actor: string[];
  director: string[];
  category: { id: string; name: string; slug: string }[];
  country: { id: string; name: string; slug: string }[];
  tmdb?: TmdbData;
  imdb?: ImdbData;
}

export interface EpisodeData {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

export interface ServerData {
  server_name: string;
  server_data: EpisodeData[];
}

export interface MovieDetailResponse {
  status: boolean;
  msg: string;
  movie: MovieDetail;
  episodes: ServerData[];
}

export interface MovieListResponse {
  status: boolean;
  items: MovieBase[];
  pathImage?: string;
}

export interface CategoryResponse {
  status: boolean;
  data: {
    items: MovieBase[];
    APP_DOMAIN_CDN_IMAGE?: string;
    params?: {
      pagination: {
        totalItems: number;
        totalItemsPerPage: number;
        currentPage: number;
        totalPages?: number;
      };
    };
  };
}

export interface WatchHistoryItem {
  movie: MovieBase;
  episode: EpisodeData;
  timestamp: number;
  duration: number;
  lastWatched: number; // Date.now()
  categories?: { id: string; name: string; slug: string }[]; // Persist categories
}

export interface Playlist {
  id: string;
  name: string;
  movies: MovieBase[];
  createdAt: number;
}

export interface AppSettings {
  language: 'en' | 'vi';
  performanceMode: 'light' | 'beauty';
  autoplay: boolean;
  skipInterval: number;
  dataSource: 'phimapi' | 'ophim';
  subdlApiKey?: string;
  autoSkipAds: boolean;
}

// --- Cast & People Interfaces ---
export interface CastMember {
  tmdb_people_id?: number;
  name: string;
  character?: string;
  original_name?: string;
  profile_path?: string;
  known_for_department?: string;
  gender?: number;
}

export interface MoviePeopleResponse {
  success: boolean;
  data?: {
    tmdb_id: number;
    peoples: CastMember[];
  };
}

// --- SubDL API Interfaces ---
export interface SubdlSubtitle {
  release_name: string;
  name: string;
  lang: string;
  author: string;
  url: string;
  sd_id: number;
  comment: string;
  releases: string;
  hi: boolean; // Hearing Impaired
  season?: number;
  episode?: number;
}

export interface SubdlSearchResponse {
  status: boolean;
  results: any[];
  subtitles: SubdlSubtitle[];
  error?: string;
}

// --- IntroDB Interfaces ---
export interface IntroTimestamp {
  start_ms: number | null;
  end_ms: number | null;
  confidence: number;
}

export interface IntroDataResponse {
  tmdb_id: number;
  type: string;
  intro?: IntroTimestamp;
  recap?: IntroTimestamp;
  credits?: IntroTimestamp;
  preview?: IntroTimestamp;
}

// --- Global Type Extensions ---
declare global {
  interface Window {
    cast: any;
    chrome: any;
    __onGCastApiAvailable: (isAvailable: boolean) => void;
    WebKitPlaybackTargetAvailabilityEvent?: any;
  }
}