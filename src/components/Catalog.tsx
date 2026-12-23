"use client";
import { useLanguage } from "@/components/Language";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Movie, tmdb } from "./movies";
import Surprise from "./Surprise";
import { Shelf } from "./MovieControls";

const moods = [
  {id:"fun", label:"Make me laugh", movie:35, tv:35},
  {id:"cozy", label:"Cozy night", movie:10751, tv:10751},
  {id:"escape", label:"Escape reality", movie:14, tv:10765},
  {id:"mystery", label:"Solve a mystery", movie:9648, tv:9648},
  {id:"rush", label:"Adrenaline", movie:28, tv:10759},
  {id:"dark", label:"Dark stories", movie:80, tv:80},
];

type Props = {
  tv: boolean;
  genres: {id: number; name: string}[];
  trending: Movie[];
  play: (movie: Movie) => void;
};

const years = Array.from({length: new Date().getFullYear() - 1886}, (_, i) => new Date().getFullYear() + 1 - i);

export default function Catalog({tv, genres, trending, play}: Props) {
  const { t } = useLanguage();

  const sheet = useRef<HTMLDialogElement>(null);
  const params = useSearchParams();
  const query = params?.get("q")?.trim() || "";
  const genre = params?.get("genre") || "";
  const year = params?.get("year") || "";
  const rating = params?.get("rating") || "";
  const mood = moods.find(item => item.id === params?.get("mood"));
  const moodGenre = mood ? String(tv ? mood.tv : mood.movie) : "";
  const filtered = !!(mood || genre || year || rating);
  const active = !!query || filtered;

  function change(values: Record<string,string>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key,value] of Object.entries(values)) {
      if (value) next.set(key,value);
      else next.delete(key);
    }
    window.history.pushState(null, "", window.location.pathname + (next.size ? "?" + next.toString() : "") + "#catalog");
  }

  return <section className="catalog scroll-mt-32" id="catalog">
    <div className="mood-block">
      <div className="mood-header">
        <h2>{t("What’s your mood?")}</h2>
        {!active && <Surprise movies={trending}/>}
        {mood && <span className="text-sm text-zinc-400">{t("Based on")} · {t(genres.find(g => String(g.id) === moodGenre)?.name || mood.label)}</span>}
      </div>
      <div role="group" aria-label={t("Mood")} className="scenes">
        {moods.map(({id,label}) => <button key={id} aria-pressed={mood?.id === id}
          onClick={() => change({mood: mood?.id === id ? "" : id})}
          className={"scene "+id}>
          <span>{t(label)}</span>
        </button>)}
      </div>
    </div>
    {!active && trending.length > 0 && <section className="ranked">
      <h2>{t("Top 10 this week")}</h2>
      <Shelf movies={trending.slice(0,10)} play={play}/>
    </section>}
    <div className="catalog-tools mb-6 flex flex-wrap items-center justify-between gap-4">
      <h2 className="flex min-w-0 items-center gap-3 [overflow-wrap:anywhere]">
        {query ? <>{t("Results for")} “{query}”<button aria-label={t("Clear search")} onClick={() => change({q:""})}><X size={20}/></button></>
          : filtered ? (tv ? t("Popular series") : t("Popular movies")) : (tv ? t("Trending TV series") : t("Trending this week"))}
      </h2>
      <button className="mobile-only filter-button" onClick={() => sheet.current?.showModal()}>
        <SlidersHorizontal size={16}/>{t("Filters")}{[genre,year,rating].filter(Boolean).length || ""}
      </button>
      <dialog className="filter-sheet" ref={sheet} aria-label={t("Filters")} onClose={e => e.currentTarget.querySelector("form")?.reset()}>
        <form key={[genre,year,rating].join("-")} onSubmit={e => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          change({genre:String(data.get("genre")),year:String(data.get("year")),rating:String(data.get("rating"))});
          sheet.current?.close();
        }}>
          <div className="flex items-center justify-between"><h2>{t("Filters")}</h2>
            <button type="button" aria-label={t("Close")} onClick={() => sheet.current?.close()}><X/></button>
          </div>
        <label>{t("Filter by genre")}<select name="genre" defaultValue={genre}>
          <option value="">{t("All genres")}</option>
          {genres.map(g => <option key={g.id} value={g.id}>{t(g.name)}</option>)}
        </select></label>
        <label>{tv ? t("First air year") : t("Release year")}<select name="year" defaultValue={year}>
          <option value="">{t("All years")}</option>
          {years.map(y => <option key={y}>{y}</option>)}
        </select></label>
        <label>{t("Minimum rating")}<select name="rating" defaultValue={rating}>
          <option value="">{t("Any rating")}</option>
          {[9,8,7,6,5,4,3,2,1].map(n => <option key={n} value={n}>★ {n}+</option>)}
        </select></label>

          <div className="flex items-center justify-between">
            <button type="button" className="accent" onClick={() => {
              change({mood:"",genre:"",year:"",rating:""});
              sheet.current?.close();
            }}>{t("Reset")}</button>
            <button type="submit" className="action">{t("Apply")}</button>
          </div>
        </form>
      </dialog>
      <div className="filters">
        <SlidersHorizontal size={18} className="text-zinc-400"/>
        <select aria-label={t("Filter by genre")} value={genre} onChange={e => change({genre:e.target.value})}>
          <option value="">{t("All genres")}</option>
          {genres.map(g => <option key={g.id} value={g.id}>{t(g.name)}</option>)}
        </select>
        <select aria-label={tv ? t("First air year") : t("Release year")} value={year} onChange={e => change({year:e.target.value})}>
          <option value="">{t("All years")}</option>
          {years.map(y => <option key={y}>{y}</option>)}
        </select>
        <select aria-label={t("Minimum rating")} value={rating} onChange={e => change({rating:e.target.value})}>
          <option value="">{t("Any rating")}</option>
          {[9,8,7,6,5,4,3,2,1].map(n => <option key={n} value={n}>★ {n}+</option>)}
        </select>
        {filtered && <button className="accent flex items-center gap-1 text-sm" onClick={() => change({mood:"",genre:"",year:"",rating:""})}>
          <RotateCcw size={15}/>{t("Reset")}
        </button>}
      </div>
    </div>
    {active ? <Results key={JSON.stringify([tv,query,genre,moodGenre,year,rating])} {...{tv,query,genre,moodGenre,year,rating,play}}/>
      : <Shelf movies={trending.slice(10)} play={play}/>}
  </section>;
}

type Search = Pick<Props,"play" | "tv"> & {query:string; genre:string; moodGenre:string; year:string; rating:string};

function Results({tv,query,genre,moodGenre,year,rating,play}: Search) {
  const { t } = useLanguage();
  const [movies,setMovies] = useState<Movie[]>([]);
  const [page,setPage] = useState(1);
  const [next,setNext] = useState(0);
  const [retry,setRetry] = useState(0);
  const [state,setState] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    async function load() {
      setState("loading");
      const args: Record<string,string> = {};
      if (year) args[tv ? "first_air_date_year" : "primary_release_year"] = year;
      if (query) args.query = query;
      else {
        if (genre || moodGenre) {
          args.with_genres = [...new Set([genre,moodGenre].filter(Boolean))].join(",");
        }
        if (rating) args["vote_average.gte"] = rating;
      }
      // Title search has no genre or score parameters. Check successive pages in bounded batches.
      let cursor = page;
      let last = page;
      const batch: Movie[] = [];
      do {
        const data = await tmdb((query ? "search/" : "discover/") + (tv ? "tv" : "movie"), signal, {...args,page:String(cursor)});
        if (signal.aborted) return;
        last = Math.min(500,data.total_pages);
        batch.push(...data.results.filter((m:Movie) =>
          (!moodGenre || m.genre_ids?.includes(Number(moodGenre))) &&
          (!genre || m.genre_ids?.includes(Number(genre))) &&
          (!rating || (m.vote_average ?? 0) >= Number(rating)) &&
          (!year || m.release_date?.startsWith(year))));
        cursor++;
      } while (cursor <= last && cursor < page+4 && batch.length < 12);
      setMovies(old => [...new Map([...old,...batch].map(m => [m.id,m])).values()]);
      setNext(cursor <= last ? cursor : 0);
      setState("ready");
    }
    load().catch(() => { if (!signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [tv,query,genre,moodGenre,year,rating,page,retry]);

  return <>
    <Surprise movies={movies}/>
    <Shelf movies={movies} play={play}/>
    <div className="mt-5 flex flex-col items-center gap-4 text-zinc-400" role="status">
      {state === "loading" && t("Finding titles…")}
      {state === "error" && <>{t("Couldn’t load titles.")}<button className="action secondary" onClick={() => setRetry(retry+1)}>{t("Try again")}</button></>}
      {state === "ready" && !movies.length && (next ? t("No matches in this batch.") : t("No titles found. Try another title or change your filters."))}
      {state === "ready" && !!next && <button className="action secondary" onClick={() => setPage(next)}>{t("Load more")}</button>}
    </div>
  </>;
}
