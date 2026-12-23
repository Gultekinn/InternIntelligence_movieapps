"use client";
import { useLanguage } from "@/components/Language";
import { FilmLogo, Preview } from "./HeroPreview";
import Assistant from "./Assistant";
import Catalog from "@/components/Catalog";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import { ChevronLeft, ChevronRight, Play, Star } from "lucide-react";
import { Save, Shelf, Trailer } from "@/components/MovieControls";
import type { RootState } from "@/redux/store";
import { Movie, tmdb } from "@/components/movies";

type Genre = {id: number; name: string};
export default function Browse({tv = false}: {tv?: boolean}) {
  return <Suspense fallback={<div className="hero animate-pulse"/>}><Discover tv={tv}/></Suspense>;
}

function Discover({tv}: {tv: boolean}) {
  const { t } = useLanguage();
  const kind = tv ? "tv" : "movie";
  const search = useSearchParams()?.get("q")?.trim();

  const saved = useSelector((s: RootState) => s.savedMovies.savedMovies);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);

  const [index, setIndex] = useState(0);
  const [trailer, play] = useState<Movie | null>(null);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {

    const c = new AbortController();
    tmdb("genre/"+kind+"/list", c.signal).then(data => setGenres(data.genres)).catch(() => {});
    return () => c.abort();
  }, [retry, kind]);
  useEffect(() => {
    const c = new AbortController();
    setState("loading");
    tmdb("trending/"+kind+"/week", c.signal)
      .then(data => { setMovies(data.results); setIndex(0); setState("ready"); })
      .catch(() => { if (!c.signal.aborted) setState("error"); });
    return () => c.abort();
  }, [retry, kind]);
  const m = movies[index];
  const count = Math.min(movies.length, 5);
  return <>
    {!search && (state === "loading" ? <div className="hero animate-pulse bg-zinc-900" aria-label={t("Loading titles")}/> :
      state === "error" ? <div className="hero">{t("Couldn’t load titles.")}
        <button className="action" onClick={() => setRetry(retry+1)}>{t("Try again")}</button></div> :
      m && <section className="hero premiere">
        {(m.backdrop_path || m.poster_path) && <Image key={m.id} priority fill sizes="100vw" alt=""
          src={"https://image.tmdb.org/t/p/original"+(m.backdrop_path || m.poster_path)}/>}
        <Preview key={"preview"+m.id} path={kind+"/"+m.id} blocked={!!trailer} advance={() => setIndex((index+1)%count)}/>
        <div key={"copy"+m.id} className="relative max-w-2xl slide-copy">
          <div className="eyebrow"><i/>{tv ? t("Featured TV series") : t("Featured this week")}</div>
          <h1 className={m.title.length > 24 ? "long" : m.title.length > 12 ? "medium" : ""}><Link href={"/"+kind+"/"+m.id}><FilmLogo path={kind+"/"+m.id} title={m.title}/></Link></h1>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            {!!m.vote_average && <span className="flex items-center gap-1"><Star size={16} color="#ffc656" fill="#ffc656"/>{m.vote_average.toFixed(1)}</span>}
            {m.release_date?.slice(0,4)}
            {genres.filter(g => m.genre_ids?.includes(g.id)).slice(0,2).map(g => <span key={g.id}>{t(g.name)}</span>)}
          </div>
          <div className="flex gap-3"><button className="action" onClick={() => play(m)}><Play size={17} fill="currentColor"/>{t("Play trailer")}</button>
            <Save movie={m} label/></div>
          <p>{m.overview}</p>
        </div>
        {count > 1 && <div className="pager reels">
          <div className="stills">
            {movies.slice(0,count).map((item,i) => <button key={item.id} aria-label={item.title}
              aria-pressed={i === index} onClick={() => setIndex(i)}>
              {(item.backdrop_path || item.poster_path) && <Image fill sizes="140px" alt=""
                src={"https://image.tmdb.org/t/p/w300"+(item.backdrop_path || item.poster_path)}/>}
            </button>)}
          </div>
          <span className="frame-count">0{index+1} / 0{count}</span>
          <span className="marks">{movies.slice(0,count).map((item,i) => <i key={item.id} className={i === index ? "current" : ""}/>)}</span>
          <button aria-label={t("Previous title")} onClick={() => setIndex((index+count-1)%count)}><ChevronLeft/></button>
          <button aria-label={t("Next title")} onClick={() => setIndex((index+1)%count)}><ChevronRight/></button>
        </div>}
      </section>)}
    <Assistant tv={tv}/>
    <Catalog tv={tv} genres={genres} trending={movies} play={play}/>
    <section id="watchlist" className="catalog scroll-mt-32">
      <h2 className="mb-6">{t("Watchlist")}</h2>
      {saved.length ? <Shelf movies={saved} play={play}/> : <p className="text-zinc-400">{t("Bookmark a movie or series to watch it later.")}</p>}
    </section>
    {trailer && <Trailer movie={trailer} close={() => play(null)}/>}
  </>;
}
