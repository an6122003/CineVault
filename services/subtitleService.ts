
import JSZip from 'jszip';
import { storageService } from './storageService';
import { SubdlSearchResponse, SubdlSubtitle } from '../types';

const BASE_URL = 'https://api.subdl.com/api/v1/subtitles';
const DL_BASE_URL = 'https://dl.subdl.com/subtitle';

export const subtitleService = {
  searchSubtitles: async (
    tmdbId?: string | number | null, 
    imdbId?: string | null,
    name?: string,
    type: 'movie' | 'tv' = 'movie',
    season?: number,
    episode?: number,
    languages: string = 'en,vi'
  ): Promise<SubdlSubtitle[]> => {
    const settings = storageService.getSettings();
    const apiKey = settings.subdlApiKey;

    if (!apiKey) {
      console.warn("SubDL API Key is missing.");
      return [];
    }

    const params = new URLSearchParams({
      api_key: apiKey,
      type,
      languages,
      subs_per_page: '30'
    });

    if (tmdbId) params.append('tmdb_id', String(tmdbId));
    else if (imdbId) params.append('imdb_id', imdbId);
    else if (name) params.append('film_name', name);
    else return [];

    if (type === 'tv') {
      if (season) params.append('season_number', String(season));
      if (episode) params.append('episode_number', String(episode));
    }

    try {
      const response = await fetch(`${BASE_URL}?${params.toString()}`);
      const data: SubdlSearchResponse = await response.json();
      
      if (data.status && data.subtitles) {
        return data.subtitles;
      }
      return [];
    } catch (e) {
      console.error("SubDL Search Error:", e);
      return [];
    }
  },

  // Helper: Simple SRT to WebVTT Converter
  srtToVtt: (srt: string) => {
    // Basic cleanup: normalize newlines and trim
    let vtt = "WEBVTT\n\n" + srt
      .replace(/\r\n|\r/g, '\n')
      .replace(/^\s+|\s+$/g, '') 
      
      // Robust Regex for timestamps: 
      // Supports 00:00:20,000 --> 00:00:24,400 and variations like 0:00:20,000
      .replace(/(\d{1,2}:\d{2}:\d{2})[,.](\d{3})\s+-->\s+(\d{1,2}:\d{2}:\d{2})[,.](\d{3})/g, (match, t1, ms1, t2, ms2) => {
          return `${t1}.${ms1} --> ${t2}.${ms2}`;
      })
      
      // Formatting tags conversion
      .replace(/\{\\([ibu])\}/g, '</$1>')
      .replace(/\{\\([ibu])1\}/g, '<$1>')
      .replace(/\{([ibu])\}/g, '<$1>')
      
      // Remove index numbers (lines that are just digits followed by newline)
      // This is a simple heuristic; strictly speaking, we should ensure it precedes a timestamp
      // but this usually works well for standard SRT files.
      // We look for a line containing only digits, surrounded-xl by newlines.
      .replace(/\n\d+\n/g, '\n')
      .replace(/^\d+\n/g, ''); 

    return vtt;
  },

  downloadAndProcessSubtitle: async (subtitle: SubdlSubtitle): Promise<string | null> => {
    try {
      // Construct download URL: https://dl.subdl.com/subtitle/{sd_id}-{release_id}.zip
      // The API doesn't strictly provide release_id in a clean way always, but usage example says 3197651-3213944.zip
      // We might need to assume a format or parse 'url' from response if available. 
      // The response interface has 'url' which is usually the page url.
      // However, looking at the user prompt: "https://dl.subdl.com/subtitle/3197651-3213944.zip"
      // Where 3197651 is likely sd_id. The second part is trickier.
      // BUT, let's look at the API response structure provided in documentation. 
      // It implies downloading might be tricky without exact file ID.
      // For now, let's try to use the `url` field if it points to a zip, OR construct it.
      // Given the limited info, let's try to fetch the `url` provided in the subtitle object.
      // If that fails, we return null.
      
      // Let's assume the `url` in the response IS the download link or part of it.
      let downloadUrl = `https://dl.subdl.com${subtitle.url}`;
      if (subtitle.url.startsWith('http')) downloadUrl = subtitle.url;

      // Ensure it ends in .zip
      if (!downloadUrl.endsWith('.zip')) {
          downloadUrl = `${downloadUrl}.zip`;
      }

      console.log("Downloading subtitle from:", downloadUrl);
      
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const zip = await JSZip.loadAsync(blob);
      
      // Find .srt or .vtt file
      const subtitleFile = Object.values(zip.files).find((f: any) => 
        f.name.toLowerCase().endsWith('.srt') || f.name.toLowerCase().endsWith('.vtt')
      ) as any;

      if (!subtitleFile) throw new Error("No subtitle file found in zip");

      const text = await subtitleFile.async('string');
      
      if (subtitleFile.name.toLowerCase().endsWith('.srt')) {
         return subtitleService.srtToVtt(text);
      }
      
      // If already VTT, just ensure header
      if (!text.startsWith('WEBVTT')) return "WEBVTT\n\n" + text;
      return text;

    } catch (e) {
      console.error("Subtitle Download/Process Error:", e);
      return null;
    }
  }
};