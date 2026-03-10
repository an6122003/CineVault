import { WatchHistoryItem, MovieBase, EpisodeData, Playlist, AppSettings } from '../types';
import { supabase } from './supabaseClient';

const STORAGE_KEY_HISTORY = 'cinevault_watch_history';
const STORAGE_KEY_USER = 'cinevault_user_creds';
const STORAGE_KEY_WATCHLIST = 'cinevault_watchlist';
const STORAGE_KEY_PLAYLISTS = 'cinevault_playlists';
const STORAGE_KEY_SETTINGS = 'cinevault_settings';
const STORAGE_KEY_PREFERENCES = 'cinevault_preferences';
const STORAGE_KEY_TERMS = 'cinevault_terms_accepted_v1';
const STORAGE_KEY_SEARCH_KEYWORDS = 'cinevault_search_keywords';
const STORAGE_KEY_SEARCH_MOVIES = 'cinevault_search_movies';

export interface UserProfile {
  name: string;
  email?: string;
  avatar: string;
  joinedAt: number;
  isGuest?: boolean;
}

export interface UserPreferences {
  likedGenres: string[];
}

// Try different prefixes common in frontend bundlers (Vite, CRA, Parcel)
// Added explicit fallback string as requested by user to ensure it works
const ENV_API_KEY = process.env.SUBDL_API_KEY ||
  process.env.REACT_APP_SUBDL_API_KEY ||
  process.env.VITE_SUBDL_API_KEY ||
  'FBe3I0rd29wfZ-USpx5_RBlkf1cmMXbx';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  performanceMode: 'beauty',
  autoplay: true,
  skipInterval: 10,
  dataSource: 'phimapi',
  subdlApiKey: ENV_API_KEY,
  autoSkipAds: true,
};

let syncTimeout: any = null;
const debouncedSync = () => {
  if (syncTimeout) clearTimeout(syncTimeout);
  syncTimeout = setTimeout(() => {
    storageService.syncPush();
  }, 5000);
};

export const storageService = {
  // --- Auth & Sync ---
  login: async (email: string, password?: string): Promise<UserProfile | null> => {
    if (password) {
      // Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      if (data.user) {
        const name = data.user.email?.split('@')[0] || 'User';
        const user: UserProfile = {
          name,
          email: data.user.email,
          avatar: `https://ui-avatars.com/api/?name=${name}&background=F3D360&color=000`,
          joinedAt: Date.now(),
          isGuest: false
        };
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));

        // Trigger Pull from Cloud
        await storageService.syncPull();
        return user;
      }
    } else {
      // Legacy Mock Auth (Fallthrough to guest-like behavior but with provided email)
      const user: UserProfile = {
        name: email,
        avatar: `https://ui-avatars.com/api/?name=${email}&background=F3D360&color=000`,
        joinedAt: Date.now(),
        isGuest: true
      };
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      return user;
    }
    return null;
  },

  resetPassword: async (email: string) => {
    // FIX: Redirect to the origin (base site) instead of a hash path.
    // The App component will listen for 'PASSWORD_RECOVERY' event and redirect to /update-password.
    // This avoids "double hash" issues (e.g. /#/update-password#access_token=...)
    const redirectTo = window.location.origin;

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo,
    });
    if (error) throw error;
  },

  updateUserPassword: async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  loginGuest: (): UserProfile => {
    const user: UserProfile = {
      name: 'Guest',
      avatar: `https://ui-avatars.com/api/?name=Guest&background=333&color=fff`,
      joinedAt: Date.now(),
      isGuest: true
    };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    return user;
  },

  logout: async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(STORAGE_KEY_USER);
    // Optional: Clear other data? For now keep it to avoid data loss shock
  },

  syncPush: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    // Only sync if we have a valid Supabase session
    if (!session?.user) return;

    const payload = {
      settings: storageService.getSettings(),
      history: storageService.getHistory(),
      watchlist: storageService.getWatchList(),
      playlists: storageService.getPlaylists(),
      preferences: storageService.getPreferences(),
      searchKeywords: storageService.getSearchKeywords(),
      searchMovies: storageService.getSearchMovies(),
    };

    try {
      // Assumes table 'user_saves' exists with columns: user_id (uuid PK), data (jsonb), updated_at (timestamptz)
      const { error } = await supabase.from('user_saves').upsert({
        user_id: session.user.id,
        data: payload,
        updated_at: new Date().toISOString()
      });

      if (error) {
        console.warn('Cloud Sync Push Error:', error.message);
        // Handle Stale Token / Deleted User
        if (error.message.includes("User from sub claim") || error.message.includes("JWT")) {
          await storageService.logout();
          window.location.reload();
        }
      } else {
        console.log('Cloud Sync: Pushed');
      }
    } catch (e) {
      console.error('Cloud Sync Push Exception:', e);
    }
  },

  syncPull: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    try {
      const { data, error } = await supabase
        .from('user_saves')
        .select('data')
        .eq('user_id', session.user.id)
        .single();

      if (error) {
        console.warn('Cloud Sync Pull Error:', error.message);
        // Handle Stale Token / Deleted User
        if (error.message.includes("User from sub claim") || error.message.includes("JWT")) {
          await storageService.logout();
          window.location.reload();
        }
        return;
      }

      if (data?.data) {
        const { settings, history, watchlist, playlists, preferences, searchKeywords, searchMovies } = data.data;
        if (settings) localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
        if (history) localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
        if (watchlist) localStorage.setItem(STORAGE_KEY_WATCHLIST, JSON.stringify(watchlist));
        if (playlists) localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
        if (preferences) localStorage.setItem(STORAGE_KEY_PREFERENCES, JSON.stringify(preferences));
        if (searchKeywords) localStorage.setItem(STORAGE_KEY_SEARCH_KEYWORDS, JSON.stringify(searchKeywords));
        if (searchMovies) localStorage.setItem(STORAGE_KEY_SEARCH_MOVIES, JSON.stringify(searchMovies));
        console.log('Cloud Sync: Pulled');
      }
    } catch (e) {
      console.error('Cloud Sync Pull Exception:', e);
    }
  },

  initialize: async () => {
    // Use getUser() to validate session with server. 
    // getSession() only checks local storage which might be stale (e.g. user deleted).
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      // If network check fails due to invalid token/user, clear the session
      // 'User from sub claim in JWT does not exist' will appear here if user was deleted
      if (error?.message?.includes("User from sub claim") || error?.message?.includes("JWT")) {
        console.log("Invalid session detected, logging out.");
        await storageService.logout();
      }
      return;
    }

    const sessionUser = data.user;

    // If we have a valid session, ensure local user reflects that
    if (sessionUser) {
      const current = storageService.getUser();
      // Update local user info if it's missing or mismatched (e.g. was Guest before)
      if (!current || current.email !== sessionUser.email || current.isGuest) {
        const name = sessionUser.email?.split('@')[0] || 'User';
        const user: UserProfile = {
          name,
          email: sessionUser.email,
          avatar: `https://ui-avatars.com/api/?name=${name}&background=F3D360&color=000`,
          joinedAt: Date.now(),
          isGuest: false
        };
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      }
      // Pull latest data
      await storageService.syncPull();
    }
  },

  // --- Settings ---
  getSettings: (): AppSettings => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    debouncedSync();
  },

  // --- Terms of Service ---
  hasAcceptedTerms: (): boolean => {
    return localStorage.getItem(STORAGE_KEY_TERMS) === 'true';
  },

  acceptTerms: () => {
    localStorage.setItem(STORAGE_KEY_TERMS, 'true');
  },

  // --- Preferences (Genres) ---
  getPreferences: (): UserPreferences => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PREFERENCES);
      return data ? JSON.parse(data) : { likedGenres: [] };
    } catch {
      return { likedGenres: [] };
    }
  },

  savePreferences: (prefs: UserPreferences) => {
    localStorage.setItem(STORAGE_KEY_PREFERENCES, JSON.stringify(prefs));
    debouncedSync();
  },

  toggleGenrePreference: (genreSlug: string): UserPreferences => {
    const prefs = storageService.getPreferences();
    if (prefs.likedGenres.includes(genreSlug)) {
      prefs.likedGenres = prefs.likedGenres.filter(g => g !== genreSlug);
    } else {
      prefs.likedGenres.push(genreSlug);
    }
    localStorage.setItem(STORAGE_KEY_PREFERENCES, JSON.stringify(prefs));
    debouncedSync();
    return prefs;
  },

  // --- History ---
  getHistory: (): Record<string, WatchHistoryItem> => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_HISTORY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error("Failed to parse history", e);
      return {};
    }
  },

  clearHistory: () => {
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    debouncedSync();
  },

  removeFromHistory: (movieSlug: string) => {
    const history = storageService.getHistory();
    if (history[movieSlug]) {
      delete history[movieSlug];
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
      debouncedSync();
    }
  },

  getWatchProgress: (movieSlug: string): WatchHistoryItem | null => {
    const history = storageService.getHistory();
    return history[movieSlug] || null;
  },

  // Update saveProgress to accept categories from the MovieDetail object if present
  saveProgress: (movie: MovieBase, episode: EpisodeData, timestamp: number, duration: number) => {
    const history = storageService.getHistory();

    // Extract categories if available (usually from MovieDetail)
    let categories = history[movie.slug]?.categories;
    if (movie.category && movie.category.length > 0) {
      categories = movie.category;
    }

    history[movie.slug] = {
      movie,
      episode,
      timestamp,
      duration,
      lastWatched: Date.now(),
      categories // Save categories
    };
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
      debouncedSync();
    } catch (e) {
      console.error("Failed to save history", e);
    }
  },

  getRecentHistory: (): WatchHistoryItem[] => {
    const history = storageService.getHistory();
    return Object.values(history).sort((a, b) => b.lastWatched - a.lastWatched);
  },

  // --- User Auth (Mock) ---
  getUser: (): UserProfile | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  // --- Watch List (Favorites) ---
  getWatchList: (): MovieBase[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_WATCHLIST);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isInWatchList: (slug: string): boolean => {
    const list = storageService.getWatchList();
    return list.some(m => m.slug === slug);
  },

  toggleWatchList: (movie: MovieBase) => {
    const list = storageService.getWatchList();
    const exists = list.find(m => m.slug === movie.slug);

    let newList;
    if (exists) {
      newList = list.filter(m => m.slug !== movie.slug);
    } else {
      newList = [movie, ...list];
    }

    localStorage.setItem(STORAGE_KEY_WATCHLIST, JSON.stringify(newList));
    debouncedSync();
    return !exists;
  },

  // --- Playlists ---
  getPlaylists: (): Playlist[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PLAYLISTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  createPlaylist: (name: string): Playlist => {
    const playlists = storageService.getPlaylists();
    const newPlaylist: Playlist = {
      id: Date.now().toString(),
      name,
      movies: [],
      createdAt: Date.now()
    };
    playlists.push(newPlaylist);
    localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
    debouncedSync();
    return newPlaylist;
  },

  deletePlaylist: (id: string) => {
    const playlists = storageService.getPlaylists().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
    debouncedSync();
  },

  addToPlaylist: (playlistId: string, movie: MovieBase) => {
    const playlists = storageService.getPlaylists();
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist) {
      if (!playlist.movies.some(m => m.slug === movie.slug)) {
        playlist.movies.push(movie);
        localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
        debouncedSync();
      }
    }
  },

  removeFromPlaylist: (playlistId: string, movieSlug: string) => {
    const playlists = storageService.getPlaylists();
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist) {
      playlist.movies = playlist.movies.filter(m => m.slug !== movieSlug);
      localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
      debouncedSync();
    }
  },

  // --- Search History ---
  getSearchKeywords: (): string[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SEARCH_KEYWORDS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addSearchKeyword: (keyword: string) => {
    if (!keyword.trim()) return;
    const keywords = storageService.getSearchKeywords();
    const filtered = keywords.filter(k => k.toLowerCase() !== keyword.toLowerCase());
    const newList = [keyword, ...filtered].slice(0, 10);
    localStorage.setItem(STORAGE_KEY_SEARCH_KEYWORDS, JSON.stringify(newList));
    debouncedSync();
  },

  clearSearchKeywords: () => {
    localStorage.removeItem(STORAGE_KEY_SEARCH_KEYWORDS);
    debouncedSync();
  },

  removeSearchKeyword: (keyword: string) => {
    const keywords = storageService.getSearchKeywords();
    const newList = keywords.filter(k => k !== keyword);
    localStorage.setItem(STORAGE_KEY_SEARCH_KEYWORDS, JSON.stringify(newList));
    debouncedSync();
  },

  getSearchMovies: (): MovieBase[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SEARCH_MOVIES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addSearchMovie: (movie: MovieBase) => {
    const movies = storageService.getSearchMovies();
    const filtered = movies.filter(m => m.slug !== movie.slug);
    const newList = [movie, ...filtered].slice(0, 10);
    localStorage.setItem(STORAGE_KEY_SEARCH_MOVIES, JSON.stringify(newList));
    debouncedSync();
  },

  clearSearchMovies: () => {
    localStorage.removeItem(STORAGE_KEY_SEARCH_MOVIES);
    debouncedSync();
  },

  removeSearchMovie: (movieSlug: string) => {
    const movies = storageService.getSearchMovies();
    const newList = movies.filter(m => m.slug !== movieSlug);
    localStorage.setItem(STORAGE_KEY_SEARCH_MOVIES, JSON.stringify(newList));
    debouncedSync();
  }
};