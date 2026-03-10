import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { X, Play, Pause, List, RotateCcw, RotateCw, Settings as SettingsIcon, Check, Cast, Airplay, ChevronsLeft, ChevronsRight, Captions, Upload, Zap, Volume2, VolumeX, LogOut, Download, MoveVertical, Type, Sun, Moon, Maximize, Minimize, SkipForward, ArrowLeft, Gauge, PictureInPicture2, Share2, ChevronRight } from 'lucide-react';
import { EpisodeData, MovieBase, SubdlSubtitle, IntroDataResponse } from '../types';
import { storageService } from '../services/storageService';
import { t } from '../services/i18n';
import { getImageUrl, movieService } from '../services/movieService';
import { subtitleService } from '../services/subtitleService';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { StatusBar } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { Chromecast } from '@caprockapps/capacitor-chromecast';

interface VideoPlayerProps {
  movie: MovieBase & { tmdb?: { id: string; type?: string }, type?: string, imdb?: { id: string } };
  episode: EpisodeData;
  episodeList: EpisodeData[];
  initialTime?: number;
  onClose: () => void;
  onEpisodeChange: (ep: EpisodeData) => void;
  isInline?: boolean;
}

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const SKIP_AD_KEYWORDS = [
  '/adjump/',
  'googleads',
  'doubleclick',
  'banner',
  'stats',
  'ads/',
  'start-0-',
  'mid-0-',
  'end-0-'
];

const ARTIFACT_KEYWORDS = [
  'convertv7'
];

const SKIP_AD_REGEX = [
  /\/segment_\d+\.ts/i,
  /^segment_\d+\.ts/i
];

const isSkipAd = (url: string) => {
  if (!url) return false;
  const lower = url.toLowerCase();
  if (SKIP_AD_KEYWORDS.some(k => lower.includes(k))) return true;
  if (SKIP_AD_REGEX.some(r => r.test(lower))) return true;
  return false;
};

const isArtifactSegment = (url: string) => {
  if (!url) return false;
  const lower = url.toLowerCase();
  return ARTIFACT_KEYWORDS.some(k => lower.includes(k));
};

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movie,
  episode,
  episodeList,
  initialTime = 0,
  onClose,
  onEpisodeChange,
  isInline = false
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(0);

  // Audio State
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [brightness, setBrightness] = useState(1);

  // Gesture State
  const [gestureFeedback, setGestureFeedback] = useState<{ type: 'volume' | 'brightness', value: number } | null>(null);
  const touchStartRef = useRef<{ x: number, y: number, time: number, val: number } | null>(null);
  const isSwipingRef = useRef(false);
  const lastTouchTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  // Refs for audio state
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const isMobile = typeof window !== 'undefined' ? (window.innerWidth < 1024 || 'ontouchstart' in window || navigator.maxTouchPoints > 0) : false;

  // Wake Lock Ref
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Quality State
  const [qualities, setQualities] = useState<{ height: number, levelIndex: number }[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1);

  // Subtitle State
  const [subtitleTracks, setSubtitleTracks] = useState<{ id: number, label: string }[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState(-1);
  const currentSubtitleRef = useRef(-1);

  const [subScale, setSubScale] = useState(1);
  const [subOffset, setSubOffset] = useState(0);
  const [subDelay, setSubDelay] = useState(0);
  const [subBgOpacity, setSubBgOpacity] = useState(0.5);
  const currentCustomSubtitleRef = useRef<{ url: string, label: string, lang: string } | null>(null);
  const activeCustomTrackObjRef = useRef<TextTrack | null>(null);

  // External SubDL State
  const [externalSubs, setExternalSubs] = useState<SubdlSubtitle[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [processingSubId, setProcessingSubId] = useState<number | null>(null);

  // Skip Timestamps
  const [skipData, setSkipData] = useState<IntroDataResponse | null>(null);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [showSkipRecap, setShowSkipRecap] = useState(false);

  const [toastMessage, setToastMessage] = useState<React.ReactNode | null>(null);
  const [showControls, setShowControls] = useState(true);

  const [isUIHovered, setIsUIHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPos, setHoverPos] = useState<number | null>(null);

  // Menus
  const [activeMenu, setActiveMenu] = useState<'none' | 'episodes' | 'quality' | 'subtitles' | 'speed'>('none');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const [autoPlayCountdown, setAutoPlayCountdown] = useState<number | null>(null);
  const [hasDismissedAutoPlay, setHasDismissedAutoPlay] = useState(false);
  const [stallCount, setStallCount] = useState(0);
  const autoPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPip, setIsPip] = useState(false);
  const originalSpeedRef = useRef(1);
  const isBoostingRef = useRef(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showSeekAnim, setShowSeekAnim] = useState<'forward' | 'backward' | null>(null);
  const lastTapRef = useRef<{ time: number, side: 'left' | 'right' | 'center' } | null>(null);
  const singleTapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [castAvailable, setCastAvailable] = useState(false);
  const [airPlayAvailable, setAirPlayAvailable] = useState(false);
  const [isCasting, setIsCasting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Skip ranges
  const skipRangesRef = useRef<{ start: number, end: number }[]>([]);

  // Track previous state for re-init
  const wasInArtifactSegmentRef = useRef<boolean>(false);
  const lastArtifactSnRef = useRef<number>(-1);

  const isSkippingRef = useRef(false);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const settings = storageService.getSettings();
  const skipInterval = settings.skipInterval || 10;
  const restorationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentIndex = episodeList.findIndex(e => e.slug === episode.slug);
  const nextEpisode = currentIndex !== -1 && currentIndex < episodeList.length - 1
    ? episodeList[currentIndex + 1]
    : null;

  const isCredits = skipData?.credits?.start_ms && (currentTime >= (skipData.credits.start_ms / 1000));
  const isNearEnd = duration > 0 && (duration - currentTime <= 60);
  const isEndsVerySoon = duration > 0 && (duration - currentTime <= 15);
  const showNextEpisodePrompt = nextEpisode && (isCredits || isNearEnd);

  // -- Implement Missing Functions --

  const resetControlsTimeout = useCallback((show = true) => {
    if (show) setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (!isUIHovered && activeMenu === 'none' && !isDraggingRef.current) {
        setShowControls(false);
      }
    }, 3000);
  }, [isUIHovered, activeMenu]); // Removed isDragging dependency

  useEffect(() => {
    if (isPlaying) {
      resetControlsTimeout();
    } else {
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    }
  }, [isPlaying, resetControlsTimeout]);

  // Lock to landscape while player is open, restore portrait on close
  useEffect(() => {
    const lockLandscape = async () => {
      try {
        await ScreenOrientation.lock({ orientation: 'landscape' });
      } catch (e) {
        console.warn('Orientation lock landscape failed:', e);
        try { await (screen.orientation as any).lock?.('landscape'); } catch { /* ignore */ }
      }
    };
    lockLandscape();

    return () => {
      const restorePortrait = async () => {
        try {
          await ScreenOrientation.lock({ orientation: 'portrait' });
        } catch (e) {
          console.warn('Orientation restore portrait failed:', e);
          try { (screen.orientation as any).unlock?.(); } catch { /* ignore */ }
        }
      };
      restorePortrait();
    };
  }, []);

  // Status Bar visibility tied to HUD
  useEffect(() => {
    const toggleStatusBar = async () => {
      try {
        if (showControls) {
          await StatusBar.show();
        } else {
          // Overlay Webview so layout doesn't jump
          await StatusBar.setOverlaysWebView({ overlay: true });
          await StatusBar.hide();
        }
      } catch (err) {
        console.warn('StatusBar toggle error:', err);
      }
    };
    toggleStatusBar();
  }, [showControls]);

  // Make sure Status Bar is restored when player closes
  useEffect(() => {
    return () => {
      const restoreStatusBar = async () => {
        try {
          await StatusBar.setOverlaysWebView({ overlay: false });
          await StatusBar.show();
        } catch (err) {
          console.warn('StatusBar restore error:', err);
        }
      };
      restoreStatusBar();
    };
  }, []);

  // Initialize Cast / AirPlay Availability
  useEffect(() => {
    // AirPlay check
    if (videoRef.current && (videoRef.current as any).webkitShowPlaybackTargetPicker) {
      setAirPlayAvailable(true);
    }

    // Google Cast check
    if (Capacitor.isNativePlatform()) {
      setCastAvailable(true);
    } else {
      const checkCast = () => {
        if (window.cast && window.cast.framework) {
          setCastAvailable(true);
          window.cast.framework.CastContext.getInstance().setOptions({
            receiverApplicationId: window.chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
            autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
          });
        }
      };

      if ((window as any).castIsReady || window.chrome?.cast?.isAvailable) {
        checkCast();
      } else {
        const handleCastReady = () => checkCast();
        window.addEventListener('cast-ready', handleCastReady);
        return () => window.removeEventListener('cast-ready', handleCastReady);
      }
    }
  }, []);


  const handlePlayPause = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
    resetControlsTimeout();
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (videoRef.current) {
      const newMuted = !isMuted;
      videoRef.current.muted = newMuted;
      setIsMuted(newMuted);
      if (!newMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const performSmartSeek = (offset: number) => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    let target = current + offset;

    if (settings.autoSkipAds && skipRangesRef.current.length > 0) {
      const landingAd = skipRangesRef.current.find(r => target >= r.start && target < (r.end - 0.5));

      if (landingAd) {
        if (offset < 0) {
          target = Math.max(0, landingAd.start - 1);
        } else {
          target = landingAd.end + 0.1;
        }

        setToastMessage(
          <div className="flex items-center gap-2 text-xs">
            <Zap size={14} className="text-primary fill-primary" />
            <span>Ad Skipped</span>
          </div>
        );
        setTimeout(() => setToastMessage(null), 1500);
      }
    }

    videoRef.current.currentTime = target;
    setCurrentTime(target);
    resetControlsTimeout(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    isDraggingRef.current = true;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
      val: e.touches[0].clientX > window.innerWidth / 2 ? volume : brightness
    };
    isSwipingRef.current = false;

    // Hold to speed up logic (2.0x) - standard 500ms
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      if (!isSwipingRef.current && videoRef.current && !videoRef.current.paused) {
        isBoostingRef.current = true;
        originalSpeedRef.current = videoRef.current.playbackRate;
        videoRef.current.playbackRate = 2.0;
        setPlaybackSpeed(2.0);
        // Hide HUD during hold-to-2x
        setShowControls(false);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        setToastMessage(
          <div className="flex items-center gap-1.5 opacity-80">
            <Zap size={12} fill="currentColor" />
            <span>2.0x Speed</span>
          </div>
        );
      }
    }, 500);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const { x: startX, y: startY, val: startVal } = touchStartRef.current;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) {
      if (!isSwipingRef.current) {
        isSwipingRef.current = true;
        // Do NOT show controls during volume/brightness swipes
      }

      const delta = -dy / window.innerHeight * 2;
      const isRight = startX > window.innerWidth / 2;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (isRight) {
          let newVol = Math.max(0, Math.min(1, startVal + delta));
          setVolume(newVol);
          if (videoRef.current) {
            videoRef.current.volume = newVol;
            videoRef.current.muted = newVol === 0;
            setIsMuted(newVol === 0);
          }
          setGestureFeedback({ type: 'volume', value: newVol });
        } else {
          let newBright = Math.max(0.2, Math.min(1.8, startVal + delta));
          setBrightness(newBright);
          setGestureFeedback({ type: 'brightness', value: newBright });
        }
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsDragging(false);
    isDraggingRef.current = false;

    // Clear hold timer and restore speed if boosted
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (isBoostingRef.current && videoRef.current) {
      const targetSpeed = originalSpeedRef.current;
      videoRef.current.playbackRate = targetSpeed;
      setPlaybackSpeed(targetSpeed);
      setToastMessage(null);
      isBoostingRef.current = false;
      // Consume the end event to prevent HUD toggle
      isSwipingRef.current = false;
      touchStartRef.current = null;
      return;
    }

    // Prevent synthesized click event on mobile
    if (e.cancelable) {
      e.preventDefault();
    }

    touchStartRef.current = null;
    if (gestureFeedback) {
      setTimeout(() => setGestureFeedback(null), 1000);
    }

    if (!isSwipingRef.current) {
      const now = Date.now();
      const last = lastTapRef.current;
      const touchX = e.changedTouches[0].clientX;
      const width = window.innerWidth;

      let side: 'left' | 'right' | 'center' = 'center';
      if (touchX < width * 0.3) side = 'left';
      else if (touchX > width * 0.7) side = 'right';

      if (last && (now - last.time < 300) && last.side === side && side !== 'center') {
        if (singleTapTimeoutRef.current) clearTimeout(singleTapTimeoutRef.current);

        if (side === 'left') {
          performSmartSeek(-skipInterval);
          setShowSeekAnim('backward');
        } else {
          performSmartSeek(skipInterval);
          setShowSeekAnim('forward');
        }
        setTimeout(() => setShowSeekAnim(null), 500);
        lastTapRef.current = null;
        // After double-tap seek, keep HUD hidden
        setShowControls(false);

      } else {
        lastTapRef.current = { time: now, side };

        // Single tap toggle logic
        if (singleTapTimeoutRef.current) clearTimeout(singleTapTimeoutRef.current);
        singleTapTimeoutRef.current = setTimeout(() => {
          setShowControls(prev => !prev);
          // If we are showing controls, start the timeout
          if (!showControls) resetControlsTimeout();
          singleTapTimeoutRef.current = null;
        }, 350);
      }
    }

    isSwipingRef.current = false;
  };

  const handleLayerClick = (e: React.MouseEvent) => {
    // This is primarily for Desktop/Mouse users
    // On mobile, touchEnd calls preventDefault() so this shouldn't fire
    if (isSwipingRef.current) return;
    setShowControls(prev => !prev);
    if (!showControls) resetControlsTimeout();
  };

  const handleProgressBarMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const time = (percent / 100) * duration;

    setHoverPos(percent);
    setHoverTime(time);
  };

  const handleProgressBarMouseLeave = () => {
    setHoverPos(null);
    setHoverTime(null);
  };

  // -- End Missing Functions --

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
  }, [volume, isMuted]);

  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      }
    } catch (err) {
      console.warn("Wake Lock Error:", err);
    }
  };

  const releaseWakeLock = async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch (err) {
      console.warn("Release Wake Lock Error:", err);
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isPlaying) {
        requestWakeLock();
      }
    };

    if (isPlaying) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [isPlaying]);

  useEffect(() => {
    if (autoPlayCountdown !== null && autoPlayCountdown > 0) {
      const timer = setTimeout(() => setAutoPlayCountdown(prev => (prev !== null ? prev - 1 : null)), 1000);
      return () => clearTimeout(timer);
    } else if (autoPlayCountdown === 0 && nextEpisode) {
      onEpisodeChange(nextEpisode);
    }
  }, [autoPlayCountdown, nextEpisode]);

  const handleSkipIntro = () => {
    if (skipData?.intro?.end_ms && videoRef.current) {
      videoRef.current.currentTime = (skipData.intro.end_ms / 1000) + 1;
      setToastMessage("Intro Skipped");
      setTimeout(() => setToastMessage(null), 1500);
    }
  };

  const handleSkipRecap = () => {
    if (skipData?.recap?.end_ms && videoRef.current) {
      videoRef.current.currentTime = (skipData.recap.end_ms / 1000) + 1;
      setToastMessage("Recap Skipped");
      setTimeout(() => setToastMessage(null), 1500);
    }
  };

  useEffect(() => {
    currentSubtitleRef.current = currentSubtitle;
    enforceSubtitleMode();
  }, [currentSubtitle]);

  // Clean up subtitles on episode change
  useEffect(() => {
    currentCustomSubtitleRef.current = null;
    activeCustomTrackObjRef.current = null;
    setSubtitleTracks([]);
    setCurrentSubtitle(-1);
    setAutoPlayCountdown(null);
    setHasDismissedAutoPlay(false);
  }, [episode.slug]);

  useEffect(() => {
    if (isInline) return;

    const requestFullscreenAndLock = async () => {
      const el = containerRef.current;
      if (!el) return;

      try {
        if (el.requestFullscreen) await el.requestFullscreen();
        // @ts-ignore
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
        // @ts-ignore
        else if (el.mozRequestFullScreen) await el.mozRequestFullScreen();
        // @ts-ignore
        else if (el.msRequestFullscreen) await el.msRequestFullscreen();

        // @ts-ignore
        if (screen.orientation && screen.orientation.lock) {
          // @ts-ignore
          await screen.orientation.lock('landscape').catch((e) => console.log('Orientation lock skipped:', e));
        } else if ((screen as any).lockOrientation) {
          // @ts-ignore
          (screen as any).lockOrientation('landscape');
        }

        setIsFullscreen(true);
      } catch (err) {
        console.warn("Auto-fullscreen failed (likely needs user gesture):", err);
      }
    };

    requestFullscreenAndLock();

    const handleFullscreenChange = () => {
      const isFull = !!document.fullscreenElement ||
        !!(document as any).webkitFullscreenElement ||
        !!(document as any).mozFullScreenElement ||
        !!(document as any).msFullscreenElement;
      setIsFullscreen(isFull);

      if (isFull && !isInline) {
        // @ts-ignore
        if (screen.orientation && screen.orientation.lock) {
          // @ts-ignore
          screen.orientation.lock('landscape').catch(() => { });
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => { });
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }

      // @ts-ignore
      if (screen.orientation && screen.orientation.unlock) {
        // @ts-ignore
        screen.orientation.unlock();
      }
    };
  }, [isInline]);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    const isCurrentlyFullscreen = !!document.fullscreenElement ||
      !!(document as any).webkitFullscreenElement ||
      !!(document as any).mozFullScreenElement ||
      !!(document as any).msFullscreenElement;

    if (!isCurrentlyFullscreen) {
      try {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
        // @ts-ignore
        else if (containerRef.current.webkitRequestFullscreen) {
          // @ts-ignore
          await containerRef.current.webkitRequestFullscreen();
        }
        // @ts-ignore
        else if (containerRef.current.mozRequestFullScreen) {
          // @ts-ignore
          await containerRef.current.mozRequestFullScreen();
        }
        // @ts-ignore
        else if (containerRef.current.msRequestFullscreen) {
          // @ts-ignore
          await containerRef.current.msRequestFullscreen();
        }

        // @ts-ignore
        if (!isInline && screen.orientation && screen.orientation.lock) {
          // @ts-ignore
          await screen.orientation.lock('landscape').catch(() => { });
        }
      } catch (e) { console.error("Enter Fullscreen Error:", e); }
    } else {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        // @ts-ignore
        else if (document.webkitExitFullscreen) {
          // @ts-ignore
          document.webkitExitFullscreen();
        }
        // @ts-ignore
        else if (document.mozCancelFullScreen) {
          // @ts-ignore
          document.mozCancelFullScreen();
        }
        // @ts-ignore
        else if (document.msExitFullscreen) {
          // @ts-ignore
          document.msExitFullscreen();
        }

        // @ts-ignore
        if (!isInline && screen.orientation && screen.orientation.unlock) {
          // @ts-ignore
          screen.orientation.unlock();
        }
      } catch (e) { console.error("Exit Fullscreen Error:", e); }
    }
  };

  const srtToVtt = subtitleService.srtToVtt;

  useEffect(() => {
    const tmdbId = movie.tmdb?.id;
    const imdbId = movie.imdb?.id;

    let type = 'movie';
    if (movie.tmdb?.type) {
      type = movie.tmdb.type;
    } else {
      if (movie.type === 'series' || movie.type === 'tvshows') type = 'tv';
      else if (movie.type === 'hoathinh') {
        const total = (movie as any).episode_total || '';
        if (episodeList.length > 1 || (total && total !== '1' && total.toLowerCase() !== 'full')) {
          type = 'tv';
        }
      }
    }

    let season = 1;
    let episodeNum = 1;

    if (type === 'tv') {
      const epMatch = episode.slug.match(/tap-(\d+)/);
      if (epMatch) episodeNum = parseInt(epMatch[1]);

      const seasonSlugMatch = movie.slug.match(/(?:phan|season)-(\d+)/i);
      const seasonNameMatch = movie.name.match(/(?:Season|Phần)\s+(\d+)/i);
      const originSeasonMatch = movie.origin_name?.match(/(?:Season|Phần)\s+(\d+)/i);

      if (seasonSlugMatch) season = parseInt(seasonSlugMatch[1]);
      else if (seasonNameMatch) season = parseInt(seasonNameMatch[1]);
      else if (originSeasonMatch) season = parseInt(originSeasonMatch[1]);
    } else {
      season = 0;
      episodeNum = 0;
    }

    if (tmdbId || imdbId) {
      movieService.getIntroTimestamps(tmdbId, imdbId, type === 'tv' ? season : undefined, type === 'tv' ? episodeNum : undefined)
        .then(data => {
          if (data) {
            setSkipData(data);
          } else {
            setSkipData(null);
          }
        });
    }

    const fetchExternalSubs = async () => {
      if (!settings.subdlApiKey) return;
      setLoadingSubs(true);

      try {
        let subs = await subtitleService.searchSubtitles(
          tmdbId,
          imdbId,
          movie.name,
          type as 'movie' | 'tv',
          season,
          episodeNum
        );

        if (subs.length === 0) {
          if (tmdbId) {
            subs = await subtitleService.searchSubtitles(null, null, movie.name, type as 'movie' | 'tv', season, episodeNum);
          }
          if (subs.length === 0 && type === 'tv') {
            subs = await subtitleService.searchSubtitles(tmdbId, null, movie.name, 'movie', 0, 0);
          }
        }
        setExternalSubs(subs);
      } catch (e) {
        console.error("Error fetching subs", e);
      } finally {
        setLoadingSubs(false);
      }
    };

    fetchExternalSubs();
  }, [movie, episode, settings.subdlApiKey, episodeList.length]);

  const applySubtitleOffsets = (track: HTMLTrackElement) => {
    if (!track.track || !track.track.cues) return;

    const cues = track.track.cues;
    if (cues.length === 0) return;

    const ranges = [...skipRangesRef.current].sort((a, b) => a.start - b.start);

    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i];

      // Store original times if not already stored
      if ((cue as any)._origStart === undefined) {
        (cue as any)._origStart = cue.startTime;
        (cue as any)._origEnd = cue.endTime;
      }

      let offset = subDelay;
      const cleanStartTime = (cue as any)._origStart;

      for (const range of ranges) {
        if (range.start <= cleanStartTime + offset) {
          offset += (range.end - range.start);
        }
      }

      cue.startTime = (cue as any)._origStart + offset;
      cue.endTime = (cue as any)._origEnd + offset;
    }
  };

  const addCustomTrack = (url: string, label: string, lang: string) => {
    if (!videoRef.current) return;

    currentCustomSubtitleRef.current = { url, label, lang };

    restoreCustomSubtitle();

    setSubtitleTracks(prev => {
      const clean = prev.filter(p => p.id !== -2);
      return [...clean, { id: -2, label }];
    });
    setCurrentSubtitle(-2);
  };

  const restoreCustomSubtitle = useCallback(() => {
    if (currentCustomSubtitleRef.current && videoRef.current) {
      const { url, label, lang } = currentCustomSubtitleRef.current;
      const video = videoRef.current;
      const CUSTOM_TRACK_ID = "custom-subtitle-track";

      // Remove ANY existing custom subtitle tracks aggressively
      const allTracks = Array.from(video.getElementsByTagName('track')) as HTMLTrackElement[];

      allTracks.forEach(t => {
        // Remove tracks with matching label, ID, or kind subtitles that are not from HLS (no src)
        if (t.id === CUSTOM_TRACK_ID || t.label === label || t.label.startsWith("Custom:")) {
          t.remove();
        }
      });

      const track = document.createElement('track');
      track.id = CUSTOM_TRACK_ID;
      track.kind = 'subtitles';
      track.label = label;
      track.srclang = lang;
      track.src = url;

      // Setting default true helps some browsers pick it up immediately
      track.default = true;

      track.onload = () => {
        if (!video || !video.contains(track)) return;
        // The track object is available now
        activeCustomTrackObjRef.current = track.track;
        if (track.track) track.track.mode = 'showing';
        applySubtitleOffsets(track);
        enforceSubtitleMode();
      };

      video.appendChild(track);

      if (track.track) {
        activeCustomTrackObjRef.current = track.track;
        track.track.mode = 'showing';
        enforceSubtitleMode();
      }
    }
  }, []);

  const enforceSubtitleMode = () => {
    const video = videoRef.current;
    if (!video || !video.textTracks) return;

    const selectedId = currentSubtitleRef.current;
    const customTrackObj = activeCustomTrackObjRef.current;

    if (hlsRef.current) {
      if (selectedId >= 0) {
        if (hlsRef.current.subtitleTrack !== selectedId) hlsRef.current.subtitleTrack = selectedId;
      } else {
        if (hlsRef.current.subtitleTrack !== -1) hlsRef.current.subtitleTrack = -1;
      }
    }

    for (let i = 0; i < video.textTracks.length; i++) {
      const track = video.textTracks[i];

      if (selectedId === -2 && customTrackObj) {
        if (track === customTrackObj) {
          if (track.mode !== 'showing') track.mode = 'showing';
        } else {
          if (track.mode !== 'disabled') track.mode = 'disabled';
        }
      } else if (selectedId === -1) {
        if (track.mode !== 'disabled') track.mode = 'disabled';
      } else {
        if (customTrackObj && track === customTrackObj) {
          if (track.mode !== 'disabled') track.mode = 'disabled';
        }
      }
    }
  };

  const handleExternalSubSelect = async (sub: SubdlSubtitle) => {
    setProcessingSubId(sub.sd_id);
    const vttContent = await subtitleService.downloadAndProcessSubtitle(sub);

    if (vttContent && videoRef.current) {
      const blob = new Blob([vttContent], { type: 'text/vtt' });
      const url = URL.createObjectURL(blob);
      addCustomTrack(url, `${sub.lang} - ${sub.release_name}`, sub.lang);
      setToastMessage("Subtitle Loaded");
    } else {
      setToastMessage("Failed to load subtitle");
    }

    setProcessingSubId(null);
    setTimeout(() => setToastMessage(null), 2000);
    setActiveMenu('none');
  };

  const handleSubtitleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !videoRef.current) return;

    // Reset file input value to allow re-selection
    if (fileInputRef.current) fileInputRef.current.value = '';

    const reader = new FileReader();
    reader.onload = (entry) => {
      let content = entry.target?.result as string;
      if (file.name.toLowerCase().endsWith('.srt')) {
        content = srtToVtt(content);
      }
      const blob = new Blob([content], { type: 'text/vtt' });
      const url = URL.createObjectURL(blob);
      addCustomTrack(url, `Custom: ${file.name}`, 'en');

      setActiveMenu('none');
      setToastMessage("Subtitle Loaded");
      setTimeout(() => setToastMessage(null), 2000);
    };
    reader.readAsText(file);
  };

  const handleSubtitleSelect = (id: number) => {
    setCurrentSubtitle(id);

    if (id === -2) {
      restoreCustomSubtitle();
    } else {
      enforceSubtitleMode();
    }
    setActiveMenu('none');
  };

  const initializePlayer = useCallback((startTime: number) => {
    const video = videoRef.current;
    if (!video) return;

    setIsPlaying(false);
    isSkippingRef.current = false;

    // Clear the active track object because DOM elements will be removed
    activeCustomTrackObjRef.current = null;

    // NOTE: Do NOT clear currentCustomSubtitleRef here. 
    // It must persist across player re-initializations (e.g. for ad skips).
    // It is cleared by the useEffect dependency on [episode.slug] instead.

    if (hlsRef.current) {
      hlsRef.current.detachMedia();
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const domTracks = video.getElementsByTagName('track');
    while (domTracks.length > 0) {
      domTracks[0].remove();
    }

    if (video.textTracks) {
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].mode = 'disabled';
      }
    }

    if (!isCasting) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          startPosition: startTime,
          enableWorker: true,
          enableSoftwareAES: true,
          fragLoadingTimeOut: 20000,
          maxBufferLength: 30,
          maxMaxBufferLength: 600,
          maxBufferHole: 0.5,
        });
        hlsRef.current = hls;

        video.removeAttribute('src');
        hls.loadSource(episode.link_m3u8);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
          const levels = data.levels.map((lvl, index) => ({ height: lvl.height, levelIndex: index }));
          setQualities(levels.sort((a, b) => b.height - a.height));

          // Use refs to prevent dependency on volume change triggering re-init
          video.volume = volumeRef.current;
          video.muted = isMutedRef.current;

          if (startTime > 0) {
            video.currentTime = startTime;
          }

          video.play().catch(() => setIsPlaying(false));

          // Attempt to restore custom subtitles if they were selected
          if (currentSubtitleRef.current === -2) {
            if (restorationTimeoutRef.current) clearTimeout(restorationTimeoutRef.current);
            restorationTimeoutRef.current = setTimeout(() => restoreCustomSubtitle(), 200);
          }
        });

        hls.on(Hls.Events.FRAG_CHANGED, (event, data) => {
          const fragUrl = data.frag.url || data.frag.relurl;
          const sn = data.frag.sn as number;

          const isArtifact = isArtifactSegment(fragUrl);
          const isSkip = isSkipAd(fragUrl);

          if (isArtifact) {
            if (lastArtifactSnRef.current !== sn) {
              wasInArtifactSegmentRef.current = true;
              lastArtifactSnRef.current = sn;
              const resume = videoRef.current ? videoRef.current.currentTime : 0;
              if (resume > 0.5) setTimeout(() => initializePlayer(resume), 100);
            }
          } else {
            if (wasInArtifactSegmentRef.current && !isSkip) {
              wasInArtifactSegmentRef.current = false;
              lastArtifactSnRef.current = -1;
              const resume = videoRef.current ? videoRef.current.currentTime : 0;
              if (resume > 0.5) setTimeout(() => initializePlayer(resume), 100);
            }
          }
        });

        hls.on(Hls.Events.ERROR, function (event, data) {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hls.recoverMediaError();
                break;
              default:
                hls.destroy();
                break;
            }
          } else if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            setStallCount(prev => {
              const next = prev + 1;
              if (next >= 3 && hls.currentLevel > 0) {
                hls.currentLevel = Math.max(0, hls.currentLevel - 1);
                setToastMessage("Network Unstable: Reducing quality...");
                setTimeout(() => setToastMessage(null), 3000);
                return 0;
              }
              return next;
            });
          }
        });

        hls.on(Hls.Events.LEVEL_LOADED, (event, data) => {
          const frags = data.details.fragments;
          const newSkipRanges: { start: number, end: number }[] = [];
          let skipStart = -1;

          frags.forEach(frag => {
            const url = frag.url || frag.relurl;
            const isSkip = isSkipAd(url);
            if (isSkip) {
              if (skipStart === -1) skipStart = frag.start;
            } else {
              if (skipStart !== -1) {
                newSkipRanges.push({ start: skipStart, end: frag.start });
                skipStart = -1;
              }
            }
          });

          if (skipStart !== -1) {
            const last = frags[frags.length - 1];
            newSkipRanges.push({ start: skipStart, end: last.start + last.duration });
          }
          skipRangesRef.current = newSkipRanges;

          // Apply offsets only if we are using custom subtitle and ranges changed significantly?
          // Actually, safe to check every time as we use _hasAdOffset flag.
          if (currentSubtitleRef.current === -2 && videoRef.current) {
            const tracks = videoRef.current.querySelectorAll('track');
            tracks.forEach(t => applySubtitleOffsets(t));
          }
        });

        hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (event, data) => {
          const tracks = data.subtitleTracks.map((t, i) => ({
            id: i,
            label: t.name || t.lang || `Track ${i + 1}`
          }));
          setSubtitleTracks(prev => {
            const custom = prev.find(p => p.id === -2);
            return custom ? [...tracks, custom] : tracks;
          });
        });

      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = episode.link_m3u8;
        video.currentTime = startTime;

        video.addEventListener('loadedmetadata', () => {
          video.currentTime = startTime;
          video.volume = volumeRef.current;
          video.muted = isMutedRef.current;
          video.play().catch(() => setIsPlaying(false));
          if (currentSubtitleRef.current === -2) {
            if (restorationTimeoutRef.current) clearTimeout(restorationTimeoutRef.current);
            restorationTimeoutRef.current = setTimeout(() => restoreCustomSubtitle(), 500);
          }
        });
      }
    }
    // Remove volume from dependency array to prevent video reload on volume change
  }, [episode.link_m3u8, isCasting, restoreCustomSubtitle]);

  useEffect(() => {
    initializePlayer(initialTime);

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [episode, initializePlayer, initialTime]);

  const handleExitRequest = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (videoRef.current) videoRef.current.pause();
    setIsPlaying(false);

    // Only inline (desktop) players should exit fullscreen immediately.
    // For mobile modal players, we stay in landscape to show the confirmation prompt.
    if (isInline) {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch (err) {
          console.error("Error exiting fullscreen:", err);
        }
      }
      onClose();
    } else {
      setShowExitConfirm(true);
    }
  };

  const handleConfirmExit = async () => {
    if (videoRef.current) {
      storageService.saveProgress(movie, episode, videoRef.current.currentTime, videoRef.current.duration);
    }

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (err) {
        // Ignore error if not in fullscreen
      }
    }

    // Explicitly unlock orientation if supported
    // @ts-ignore
    if (screen.orientation && screen.orientation.unlock) {
      // @ts-ignore
      screen.orientation.unlock();
    }

    onClose();
  };

  const handleCancelExit = () => {
    setShowExitConfirm(false);
    if (videoRef.current) videoRef.current.play();
    setIsPlaying(true);
  };

  const handleCast = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await Chromecast.requestSession();
        setIsCasting(true);
        const success = await Chromecast.launchMedia(episode.link_m3u8);
        if (success) {
          setToastMessage("Playing on Cast Device");
          setTimeout(() => setToastMessage(null), 2000);
          if (videoRef.current) videoRef.current.pause();
        } else {
          setToastMessage("Failed to play on Cast device");
          setTimeout(() => setToastMessage(null), 2000);
        }
      } catch (e: any) {
        setToastMessage("Failed to connect to Cast device");
        setTimeout(() => setToastMessage(null), 2000);
      }
      return;
    }

    if (castAvailable && window.cast && window.cast.framework) {
      try {
        const context = window.cast.framework.CastContext.getInstance();
        await context.requestSession();
        const session = context.getCurrentSession();
        if (session) {
          setIsCasting(true);
          const mediaInfo = new window.chrome.cast.media.MediaInfo(episode.link_m3u8, 'application/vnd.apple.mpegurl');
          mediaInfo.streamType = window.chrome.cast.media.StreamType.BUFFERED;
          mediaInfo.metadata = new window.chrome.cast.media.GenericMediaMetadata();
          mediaInfo.metadata.title = movie.name;
          mediaInfo.metadata.subtitle = episode.name;
          const poster = getImageUrl(movie.poster_url);
          if (poster) mediaInfo.metadata.images = [new window.chrome.cast.Image(poster)];

          const request = new window.chrome.cast.media.LoadRequest(mediaInfo);
          request.currentTime = videoRef.current ? videoRef.current.currentTime : initialTime;
          request.autoplay = true;

          session.loadMedia(request).then(
            () => {
              setToastMessage("Playing on Cast Device");
              setTimeout(() => setToastMessage(null), 2000);
              if (videoRef.current) videoRef.current.pause();
            },
            (errorCode: any) => {
              console.error('Cast load error code:', errorCode);
              setToastMessage("Failed to play on Cast device");
              setTimeout(() => setToastMessage(null), 2000);
            }
          );
        }
      } catch (e: any) {
        if (e !== 'cancel') {
          setToastMessage("Cast Error");
          setTimeout(() => setToastMessage(null), 2000);
        }
      }
    } else if (airPlayAvailable && videoRef.current && (videoRef.current as any).webkitShowPlaybackTargetPicker) {
      (videoRef.current as any).webkitShowPlaybackTargetPicker();
    } else {
      setToastMessage("Casting is not supported on this device's browser/app");
      setTimeout(() => setToastMessage(null), 2500);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className={`${isInline ? 'relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl' : 'fixed inset-0 z-50 bg-black'} flex items-center justify-center`}
      onMouseMove={(e) => {
        // Prevent simulated layout-shift mousemoves on mobile from waking HUD
        if (!isMobile && (Math.abs(e.movementX) > 0 || Math.abs(e.movementY) > 0)) {
          resetControlsTimeout();
        }
      }}
    >
      <style>
        {`
          video::cue {
            font-size: ${subScale}em !important;
            text-shadow: 2px 2px 4px black;
            background-color: rgba(0,0,0,${subBgOpacity}) !important;
          }
          video::-webkit-media-text-track-display {
             transform: translateY(${subOffset}%);
          }
          video::-webkit-media-text-track-container {
             transform: translateY(${subOffset}%);
          }
          input[type=range]::-moz-range-thumb {
            height: 12px;
            width: 12px;
            border-radius: 50%;
            background: #10B981;
            cursor: pointer;
            border: none;
          }
          input[type=range]::-moz-range-track {
            width: 100%;
            height: 4px;
            background: rgba(255,255,255,0.3);
            border-radius: 2px;
          }
        `}
      </style>

      {isCasting ? (
        <div className="flex flex-col items-center justify-center text-white space-y-4 bg-surface/50 w-full h-full">
          <Cast size={64} className="animate-pulse text-primary" />
          <h2 className="text-xl font-bold">Casting to Device</h2>
          <p className="text-gray-400">{movie.name} - {episode.name}</p>
        </div>
      ) : (
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          style={{ filter: `brightness(${brightness})` }}
          onPlay={() => {
            setIsPlaying(true);
            if (pauseSaveTimeoutRef.current) clearTimeout(pauseSaveTimeoutRef.current);
          }}
          onPause={() => {
            setIsPlaying(false);
            if (pauseSaveTimeoutRef.current) clearTimeout(pauseSaveTimeoutRef.current);
            pauseSaveTimeoutRef.current = setTimeout(() => {
              if (videoRef.current) {
                storageService.saveProgress(movie, episode, videoRef.current.currentTime, videoRef.current.duration || 0);
              }
            }, 3000);
          }}
          onTimeUpdate={() => {
            if (videoRef.current) {
              const t = videoRef.current.currentTime;

              enforceSubtitleMode();

              if (skipData) {
                if (skipData.intro && skipData.intro.start_ms && skipData.intro.end_ms) {
                  const start = skipData.intro.start_ms / 1000;
                  const end = skipData.intro.end_ms / 1000;
                  setShowSkipIntro(t >= start && t <= end);
                }
                if (skipData.recap && skipData.recap.start_ms && skipData.recap.end_ms) {
                  const start = skipData.recap.start_ms / 1000;
                  const end = skipData.recap.end_ms / 1000;
                  setShowSkipRecap(t >= start && t <= end);
                }
              }

              if (!isSkippingRef.current && !videoRef.current.seeking) {

                if (settings.autoSkipAds) {
                  const skipRange = skipRangesRef.current.find(r => t >= r.start && t < r.end - 0.5);
                  if (skipRange) {
                    isSkippingRef.current = true;
                    setToastMessage(
                      <div className="flex items-center gap-2">
                        <Zap size={16} className="text-primary fill-primary" />
                        <span>Skipping Ad...</span>
                      </div>
                    );
                    if (videoRef.current) videoRef.current.muted = true;

                    const jumpTarget = skipRange.end + 0.1;
                    setTimeout(() => {
                      initializePlayer(jumpTarget);
                    }, 50);
                    setTimeout(() => setToastMessage(null), 2000);
                    return;
                  }
                }
              }
              const d = videoRef.current.duration || 0;
              const isCreditsLocal = skipData?.credits?.start_ms && (t >= (skipData.credits.start_ms / 1000));
              const isEndsVerySoonLocal = d > 0 && (d - t <= 15);
              const isNearEndLocal = d > 0 && (d - t <= 60);
              const showNextPromptLocal = nextEpisode && (isCreditsLocal || isNearEndLocal);

              if (showNextPromptLocal && !autoPlayCountdown && !hasDismissedAutoPlay && settings.autoplay) {
                // Only start the automatic countdown if we are in credits or very near the actual end
                if (isCreditsLocal || isEndsVerySoonLocal) {
                  setAutoPlayCountdown(10);
                }
              } else if (!showNextPromptLocal) {
                setAutoPlayCountdown(null);
              }
              setCurrentTime(t);
              setDuration(videoRef.current.duration || 0);
            }
          }} onEnded={() => {
            setIsPlaying(false);
            if (nextEpisode && settings.autoplay) {
              if (autoPlayCountdown !== null) setAutoPlayCountdown(0);
              else onEpisodeChange(nextEpisode);
            }
            else setShowControls(true);
          }} playsInline crossOrigin="anonymous">
        </video>
      )}

      {/* Inputs and Touch Layers ... */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleSubtitleUpload}
        accept=".vtt,.srt"
        className="hidden"
      />

      {!isCasting && (
        <div
          className="absolute inset-0 z-20"
          style={{ touchAction: 'none' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleLayerClick}
        />
      )}

      {/* Gesture Feedback Center Icon */}
      {gestureFeedback && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface/70 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center justify-center z-50 animate-in fade-in zoom-in duration-200">
          {gestureFeedback.type === 'volume' ? (
            <>
              {gestureFeedback.value === 0 ? <VolumeX size={48} className="text-white mb-2" /> : <Volume2 size={48} className="text-white mb-2" />}
              <div className="w-24 h-1.5 bg-white/30 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${gestureFeedback.value * 100}%` }} />
              </div>
            </>
          ) : (
            <>
              {gestureFeedback.value < 0.5 ? <Moon size={48} className="text-white mb-2" /> : <Sun size={48} className="text-white mb-2" />}
              <div className="w-24 h-1.5 bg-white/30 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, (gestureFeedback.value - 0.2) / 1.6 * 100))}%` }} />
              </div>
            </>
          )}
        </div>
      )}

      {(showSeekAnim === 'backward' || showSeekAnim === 'forward') && (
        <div className={`absolute ${showSeekAnim === 'backward' ? 'left-10 md:left-20' : 'right-10 md:right-20'} top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center pointer-events-none animate-ping duration-300`}>
          <div className="bg-black/50 rounded-full p-4 md:p-6 backdrop-blur-md">
            {showSeekAnim === 'backward' ? <ChevronsLeft size={32} className="text-white" /> : <ChevronsRight size={32} className="text-white" />}
            <span className="text-white font-bold text-xs md:text-sm mt-1">{showSeekAnim === 'backward' ? '-' : '+'}{skipInterval}s</span>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="absolute top-8 md:top-12 left-1/2 -translate-x-1/2 bg-black/40 text-white px-4 py-2 rounded-full z-[60] animate-in fade-in slide-in-from-top-2 duration-300 pointer-events-none font-black text-[10px] md:text-xs backdrop-blur-md border border-white/5 flex items-center justify-center tracking-[0.2em] uppercase">
          {toastMessage}
        </div>
      )}

      {showExitConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
          <div className="bg-surface p-6 rounded-2xl border border-white/10 max-w-sm w-full shadow-2xl transform scale-100">
            <h3 className="text-xl font-bold text-white mb-2">Stop Watching?</h3>
            <p className="text-gray-400 text-sm mb-6">Your progress will be saved so you can pick up where you left off.</p>
            <div className="flex gap-3">
              <button onClick={handleCancelExit} className="flex-1 py-3 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-colors">
                Resume
              </button>
              <button onClick={handleConfirmExit} className="flex-1 py-3 rounded-xl font-bold bg-primary text-black hover:bg-yellow-400 transition-colors">
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Skip Intro / Recap Buttons */}
      <div className="absolute bottom-24 left-4 z-40 flex flex-col gap-2">
        {showSkipIntro && (
          <button
            onClick={(e) => { e.stopPropagation(); handleSkipIntro(); }}
            className="bg-white/10 text-white backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/20 transition-all animate-fade-in"
          >
            Skip Intro <ChevronsRight size={16} />
          </button>
        )}
        {showSkipRecap && (
          <button
            onClick={(e) => { e.stopPropagation(); handleSkipRecap(); }}
            className="bg-white/10 text-white backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/20 transition-all animate-fade-in"
          >
            Skip Recap <ChevronsRight size={16} />
          </button>
        )}
      </div>

      {/* Next Episode Prompt Overlay */}
      {showNextEpisodePrompt && nextEpisode && (
        <div
          className={`absolute transition-all duration-500 z-40 animate-in slide-in-from-right fade-in 
            ${showControls ? 'bottom-32 md:bottom-40' : 'bottom-20 md:bottom-24'} 
            right-4 md:right-8`}
        >
          <div
            onClick={() => { if (autoPlayCountdown === null) onEpisodeChange(nextEpisode); }}
            className={`
              ${autoPlayCountdown !== null
                ? 'bg-black/80 p-4 md:p-5 rounded-2xl flex-col items-end w-[220px] md:w-[280px]'
                : 'bg-black/40 hover:bg-surface/70 p-1.5 md:p-2 pr-3 md:pr-4 rounded-full flex-row items-center gap-3 md:gap-4 cursor-pointer group'} 
              backdrop-blur-xl border border-white/10 flex shadow-2xl transition-all duration-500 relative
            `}
          >
            {/* Main Content Area */}
            <div className={`flex items-center gap-4 ${autoPlayCountdown !== null ? 'w-full mb-3' : ''}`}>
              {autoPlayCountdown !== null ? (
                <div className="relative w-12 h-12 flex items-center justify-center bg-white/5 rounded-full border border-white/10 shrink-0">
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" className="text-white/10" />
                    <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="125.6" strokeDashoffset={125.6 - (125.6 * (autoPlayCountdown / 10))} className="text-primary transition-all duration-1000 linear" />
                  </svg>
                  <span className="text-lg font-black text-white z-10">{autoPlayCountdown}</span>
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-black shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                  <Play size={16} fill="black" />
                </div>
              )}

              <div className={autoPlayCountdown !== null ? 'flex-1 text-right' : 'flex flex-col'}>
                <p className={`${autoPlayCountdown !== null ? 'text-[9px] md:text-[10px] mb-1' : 'text-[8px]'} font-black text-primary uppercase tracking-widest`}>
                  {autoPlayCountdown !== null ? 'Up Next' : 'Next Episode'}
                </p>
                <p className={`text-white font-bold ${autoPlayCountdown !== null ? 'text-sm md:text-base' : 'text-[10px] md:text-xs'} line-clamp-1`}>
                  {nextEpisode.name}
                </p>
              </div>
            </div>

            {/* Action Buttons (Only for active countdown) */}
            {autoPlayCountdown !== null ? (
              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={(e) => { e.stopPropagation(); setAutoPlayCountdown(null); setHasDismissedAutoPlay(true); }}
                  className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-xs font-black transition-all"
                >
                  Skip Auto-play
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onEpisodeChange(nextEpisode); }}
                  className="flex-[1.5] bg-primary hover:bg-yellow-400 text-black py-3 rounded-xl font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
                >
                  <Play size={16} fill="black" />
                  <span>Play Now</span>
                </button>
              </div>
            ) : (
              <SkipForward size={16} className="text-white/30 group-hover:text-white group-hover:translate-x-1 transition-all" />
            )}
          </div>
        </div>
      )}

      {/* Main UI Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60 transition-opacity duration-300 flex flex-col justify-between p-3 md:p-8 safe-area z-30 pointer-events-none ${showControls || isCasting || activeMenu !== 'none' ? 'opacity-100' : 'opacity-0'}`}>

        {/* Header - Track Hover */}
        <div
          className="relative flex items-center justify-between gap-2 w-full md:px-6 pointer-events-auto min-h-[48px]"
          onMouseEnter={() => setIsUIHovered(true)}
          onMouseLeave={() => setIsUIHovered(false)}
        >
          {/* Left: Close Button */}
          <div className="z-20 flex items-center">
            <button onClick={handleExitRequest} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center shadow-lg hover:bg-white/20">
              {isInline ? <ArrowLeft size={24} /> : <X size={20} />}
            </button>
          </div>

          {/* Center: Title (Responsive flex instead of absolute) */}
          <div className="flex-1 flex flex-col items-center justify-center min-w-0 px-2 select-none">
            <h3 className="text-white font-bold text-[10px] md:text-lg truncate uppercase tracking-wider leading-tight drop-shadow-md w-full text-center">
              {movie.name}
            </h3>
            <p className="text-primary text-[9px] md:text-sm font-medium drop-shadow-md truncate w-full text-center">
              Tập {episode.name.replace(/[^0-9]/g, '') || episode.name}
            </p>
          </div>

          {/* Right: Actions */}
          <div className="z-20 flex items-center gap-2 md:gap-4">
            {/* Volume Control - Desktop Only */}
            <div
              className="hidden md:flex relative items-center group/volume"
              onMouseEnter={() => setShowVolumeSlider(true)}
              onMouseLeave={() => setShowVolumeSlider(false)}
            >
              <div className={`transition-all duration-300 overflow-hidden ${showVolumeSlider ? 'w-24 md:w-32 opacity-100 mr-2' : 'w-0 opacity-0'}`}>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={handleVolumeChange}
                  onMouseDown={() => { setIsDragging(true); isDraggingRef.current = true; }}
                  onMouseUp={() => { setIsDragging(false); isDraggingRef.current = false; }}
                  onTouchStart={() => { setIsDragging(true); isDraggingRef.current = true; }}
                  onTouchEnd={() => { setIsDragging(false); isDraggingRef.current = false; }}
                  className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer"
                />
              </div>
              <button onClick={toggleMute} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>

            <button onClick={(e) => { e.stopPropagation(); handleCast(); }} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center hover:bg-white/20 transition-all ${castAvailable || airPlayAvailable ? 'bg-white/10 text-white' : 'text-white/40'}`}>
              {airPlayAvailable ? <Airplay size={20} /> : <Cast size={20} className={`${isCasting ? "text-primary" : "currentColor"}`} />}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                const url = new URL(window.location.href);
                url.searchParams.set('ep', episode.slug);
                url.searchParams.set('t', Math.floor(currentTime).toString());
                navigator.clipboard.writeText(url.toString());
                setToastMessage("Link copied with timestamp!");
                setTimeout(() => setToastMessage(null), 2000);
              }}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white hidden md:flex items-center justify-center hover:bg-white/20 transition-all"
              title="Copy link at current time"
            >
              <Share2 size={20} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); setActiveMenu('subtitles'); }} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
              <Captions size={20} className={currentSubtitle !== -1 ? 'text-primary' : 'text-white'} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); setActiveMenu('speed'); }} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
              <Gauge size={20} className={playbackSpeed !== 1 ? 'text-primary' : 'text-white'} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (document.pictureInPictureEnabled && videoRef.current) {
                  if (document.pictureInPictureElement) document.exitPictureInPicture();
                  else videoRef.current.requestPictureInPicture().catch(console.error);
                }
              }}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all hidden md:flex"
            >
              <PictureInPicture2 size={20} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); setActiveMenu('quality'); }} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
              <SettingsIcon size={20} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); setActiveMenu('episodes'); }} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
              <List size={20} />
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        {!isCasting && (
          <div className="absolute inset-0 flex items-center justify-center gap-6 md:gap-16 pointer-events-none">
            <button
              onMouseEnter={() => setIsUIHovered(true)}
              onMouseLeave={() => setIsUIHovered(false)}
              onClick={(e) => { e.stopPropagation(); performSmartSeek(-skipInterval); }}
              className="pointer-events-auto w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 text-white backdrop-blur-md flex items-center justify-center shadow-xl active:scale-90 transition-transform hover:bg-white/10"
            >
              <RotateCcw size={20} className="md:w-8 md:h-8" />
            </button>

            <button
              onMouseEnter={() => setIsUIHovered(true)}
              onMouseLeave={() => setIsUIHovered(false)}
              onClick={handlePlayPause}
              className="pointer-events-auto w-16 h-16 md:w-24 md:h-24 rounded-full bg-primary text-black shadow-2xl shadow-primary/30 active:scale-90 flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause size={32} fill="black" className="md:w-12 md:h-12" /> : <Play size={32} fill="black" className="ml-1 md:w-12 md:h-12" />}
            </button>

            <button
              onMouseEnter={() => setIsUIHovered(true)}
              onMouseLeave={() => setIsUIHovered(false)}
              onClick={(e) => { e.stopPropagation(); performSmartSeek(skipInterval); }}
              className="pointer-events-auto w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 text-white backdrop-blur-md flex items-center justify-center shadow-xl active:scale-90 transition-transform hover:bg-white/10"
            >
              <RotateCw size={20} className="md:w-8 md:h-8" />
            </button>
          </div>
        )}

        {/* Progress Bar & Bottom Controls */}
        {!isCasting && (
          <div
            className="mb-4 md:mb-12 px-4 md:px-12 w-full pointer-events-auto flex items-end gap-4"
            onClick={e => e.stopPropagation()}
            onMouseEnter={() => setIsUIHovered(true)}
            onMouseLeave={() => setIsUIHovered(false)}
          >
            <div className="flex-1">
              <div className="flex items-center justify-between text-[10px] md:text-xs font-black text-white mb-2 select-none">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>

              <div
                ref={progressBarRef}
                className="relative w-full h-5 md:h-6 flex items-center group cursor-pointer touch-none"
                onMouseMove={handleProgressBarMouseMove}
                onMouseLeave={handleProgressBarMouseLeave}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
                  const time = (percent / 100) * duration;
                  if (videoRef.current) videoRef.current.currentTime = time;
                  setCurrentTime(time);
                  resetControlsTimeout();
                }}
              >
                {hoverPos !== null && hoverTime !== null && (
                  <div
                    className="absolute bottom-full mb-2 bg-white/10 backdrop-blur-md text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-xl border border-white/10 pointer-events-none transform -translate-x-1/2"
                    style={{ left: `${hoverPos}%` }}
                  >
                    {formatTime(hoverTime)}
                  </div>
                )}
                <div className="absolute left-0 right-0 h-1 md:h-1.5 bg-white/20 rounded-full overflow-hidden" />
                <div
                  className="absolute left-0 h-1 md:h-1.5 bg-primary rounded-full z-10 pointer-events-none"
                  style={{ width: `${progressPercent}%` }}
                />
                <div
                  className="absolute h-3 w-3 md:h-4 md:w-4 bg-primary rounded-full shadow-lg shadow-black/50 z-20 pointer-events-none transform -translate-x-1/2 transition-transform duration-100"
                  style={{ left: `${progressPercent}%` }}
                />
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onChange={e => {
                    const time = parseFloat(e.target.value);
                    if (videoRef.current) videoRef.current.currentTime = time;
                    setCurrentTime(time);
                    resetControlsTimeout();
                  }}
                  onMouseDown={() => { setIsDragging(true); isDraggingRef.current = true; }}
                  onMouseUp={() => { setIsDragging(false); isDraggingRef.current = false; }}
                  onTouchStart={() => { setIsDragging(true); isDraggingRef.current = true; }}
                  onTouchEnd={() => { setIsDragging(false); isDraggingRef.current = false; }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30"
                />
              </div>
            </div>

            {/* Force Landscape Button */}
            <button
              onClick={toggleFullscreen}
              className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all mb-1"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
        )}
      </div>

      {/* Side Menu */}
      {activeMenu !== 'none' && (
        <div className="absolute inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setActiveMenu('none')} />
          <div className="w-72 md:w-96 h-full bg-background/95 backdrop-blur-xl border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/5">
              <h3 className="text-white font-black uppercase tracking-widest text-sm md:text-lg">
                {activeMenu === 'episodes' && t('detail_episodes')}
                {activeMenu === 'quality' && t('player_quality')}
                {activeMenu === 'subtitles' && 'Subtitles (CC)'}
              </h3>
              <button onClick={() => setActiveMenu('none')}><X size={20} className="text-gray-400 hover:text-white" /></button>
            </div>

            <div className="overflow-y-auto no-scrollbar flex-1 p-4 space-y-2">
              {activeMenu === 'episodes' && episodeList.map(ep => (
                <button key={ep.slug} onClick={() => { onEpisodeChange(ep); setActiveMenu('none'); }} className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${ep.slug === episode.slug ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/5'}`}>
                  <span className="truncate pr-2">{ep.name}</span>
                  {ep.slug === episode.slug && <Check size={16} />}
                </button>
              ))}

              {activeMenu === 'quality' && qualities.map(q => (
                <button key={q.levelIndex} onClick={() => { if (hlsRef.current) hlsRef.current.currentLevel = q.levelIndex; setCurrentLevel(q.levelIndex); setActiveMenu('none'); }} className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${currentLevel === q.levelIndex ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/5'}`}>
                  <span>{q.height}p</span>
                  {currentLevel === q.levelIndex && <Check size={16} />}
                </button>
              ))}
              {activeMenu === 'quality' && (
                <button onClick={() => { if (hlsRef.current) hlsRef.current.currentLevel = -1; setCurrentLevel(-1); setActiveMenu('none'); }} className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${currentLevel === -1 ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/5'}`}>
                  <span>Auto</span>
                  {currentLevel === -1 && <Check size={16} />}
                </button>
              )}

              {activeMenu === 'subtitles' && (
                <>
                  {/* Subtitle Customization Controls */}
                  <div className="bg-white/5 rounded-xl p-4 mb-4 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Type size={12} /> Size</span>
                        <span>{Math.round(subScale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.1"
                        value={subScale}
                        onChange={(e) => setSubScale(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Sun size={12} /> Bg Opacity</span>
                        <span>{Math.round(subBgOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={subBgOpacity}
                        onChange={(e) => setSubBgOpacity(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><MoveVertical size={12} /> Position (Vertical)</span>
                        <span>{subOffset}%</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="50"
                        step="5"
                        value={subOffset}
                        onChange={(e) => setSubOffset(parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-600">
                        <span>Upper</span>
                        <span>Lower</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><RotateCcw size={12} /> Sync Delay (seconds)</span>
                        <span className={subDelay !== 0 ? 'text-primary' : ''}>{subDelay > 0 ? '+' : ''}{subDelay.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min="-5"
                        max="5"
                        step="0.1"
                        value={subDelay}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setSubDelay(val);
                          // Re-apply to all tracks
                          if (videoRef.current) {
                            const tracks = videoRef.current.querySelectorAll('track');
                            tracks.forEach(t => applySubtitleOffsets(t));
                          }
                        }}
                        className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <button onClick={() => handleSubtitleSelect(-1)} className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${currentSubtitle === -1 ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/10'}`}>
                    <span>Off</span>
                    {currentSubtitle === -1 && <Check size={16} />}
                  </button>

                  {subtitleTracks.map(track => (
                    <button key={track.id} onClick={() => handleSubtitleSelect(track.id)} className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${currentSubtitle === track.id ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/5'}`}>
                      <span className="truncate pr-2">{track.label}</span>
                      {currentSubtitle === track.id && <Check size={16} />}
                    </button>
                  ))}

                  <div className="h-px bg-white/10 my-2" />

                  <button onClick={() => fileInputRef.current?.click()} className="w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-3 bg-white/5 hover:bg-white/10 text-primary border border-primary/20 border-dashed">
                    <Upload size={16} />
                    <span>Upload .SRT or .VTT</span>
                  </button>

                  {externalSubs.length > 0 && (
                    <>
                      <div className="mt-4 mb-2 flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Available Online</span>
                        <div className="h-px flex-1 bg-white/10"></div>
                      </div>
                      {externalSubs.map((sub) => (
                        <button
                          key={sub.sd_id}
                          onClick={() => handleExternalSubSelect(sub)}
                          className="w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-medium flex flex-col gap-1 transition-colors bg-surface hover:bg-white/5 border border-white/5"
                          disabled={processingSubId === sub.sd_id}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white flex items-center gap-2">
                              {sub.lang}
                              {processingSubId === sub.sd_id && <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
                            </span>
                            <span className="text-[10px] text-gray-500 bg-black/20 px-1.5 py-0.5 rounded">{sub.author}</span>
                          </div>
                          <span className="text-[10px] text-gray-400 truncate w-full">{sub.release_name}</span>
                        </button>
                      ))}
                    </>
                  )}

                  {!settings.subdlApiKey && (
                    <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-xs text-yellow-200">
                      Add SubDL API Key in Settings to find more subtitles.
                    </div>
                  )}

                  {loadingSubs && (
                    <div className="mt-2 text-center text-xs text-gray-500 animate-pulse">Searching online subs...</div>
                  )}
                </>
              )}

              {activeMenu === 'speed' && [0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                <button
                  key={speed}
                  onClick={() => {
                    if (videoRef.current) videoRef.current.playbackRate = speed;
                    setPlaybackSpeed(speed);
                    setActiveMenu('none');
                  }}
                  className={`w-full text-left p-3.5 rounded-xl text-xs md:text-sm font-bold flex items-center justify-between transition-colors ${playbackSpeed === speed ? 'bg-primary text-black' : 'bg-surface text-white hover:bg-white/5'}`}
                >
                  <span>{speed === 1 ? 'Normal' : `${speed}x`}</span>
                  {playbackSpeed === speed && <Check size={16} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;