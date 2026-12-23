import { normalizeSeries } from "./media";

export interface Movie {
  tv?: boolean;
  id: number;
  title: string;
  poster_path: string;
  backdrop_path?: string;
  overview?: string;
  release_date?: string;
  vote_average?: number;
  genre_ids?: number[];
}

export async function tmdb(path: string, signal: AbortSignal, params: Record<string,string> = {}) {
  const search = new URLSearchParams({api_key: "e6199d4a2ef9eb0080b02488fa05e890", ...params});
  const lang = document.documentElement.lang;
  const locale = ({az:"az-AZ", tr:"tr-TR", ru:"ru-RU"} as Record<string,string>)[lang] || "en-US";
  async function request(language:string) {
    const query = new URLSearchParams(search);
    query.set("language",language);
    const response = await fetch("https://api.themoviedb.org/3/" + path + "?" + query, {signal});
    if (!response.ok) throw new Error("Movie request failed");
    return response.json();
  }
  const english = "en-US";
  const data = await request(path.startsWith("genre/") ? english : locale);
  type Entry = {id:number; overview?:string; name?:string; title?:string};
  const entries: Entry[] = data.episodes ?? data.results ?? [data];
  const needsText = entries.some(item => "overview" in item && !item.overview);
  if (locale !== english && (needsText || data.videos || path.endsWith("/videos"))) {
    try {
      const fallback = await request(english);
      const originals: Entry[] = fallback.episodes ?? fallback.results ?? [fallback];
      for (const item of entries) {
        const source = originals.find(row => row.id === item.id);
        if (source && !item.overview) item.overview = source.overview;
      }
      if (data.videos && !data.videos.results.some((v:{type:string}) => v.type === "Trailer")) {
        data.videos.results = [...data.videos.results, ...(fallback.videos?.results ?? [])];
      }
      if (path.endsWith("/videos") && !data.results.some((v:{type:string}) => v.type === "Trailer")) {
        data.results = fallback.results;
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }

  const series = ["search/tv", "discover/tv", "trending/tv/week"].includes(path) || /^tv\/\d+$/.test(path);
  return series ? normalizeSeries(data) : data;
}
