"use client";
import { useLanguage } from "@/components/Language";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { Bookmark, Check, Play, Star, X } from "lucide-react";
import { addMovie, removeMovie } from "@/redux/savedMoviesSlice";
import type { RootState } from "@/redux/store";
import { Movie, tmdb } from "@/components/movies";

type Video = {site: string; type: string; key: string};

export function Save({movie, label = false}: {movie: Movie; label?: boolean}) {
  const { t } = useLanguage();
  const saved = useSelector((s: RootState) => s.savedMovies.savedMovies.some(m => m.id === movie.id && !!m.tv === !!movie.tv));
  const dispatch = useDispatch();
  return <button className={label ? "action secondary" : "bookmark"} aria-pressed={saved}
    aria-label={(saved ? t("Remove from watchlist") : t("Add to watchlist")) + ": " + movie.title}
    onClick={() => saved ? dispatch(removeMovie({id:movie.id, tv:movie.tv})) : dispatch(addMovie(movie))}>
    {saved ? <Check size={19}/> : <Bookmark size={19}/>}
    {label && (saved ? t("Saved") : t("Watchlist"))}
  </button>;
}

export function Trailer({movie, close, videoKey}: {movie: Movie; close: () => void; videoKey?: string}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => {
    dialog.current?.showModal();
    if (videoKey) { setKey(videoKey); return; }
    const controller = new AbortController();
    tmdb((movie.tv ? "tv/" : "movie/")+movie.id+"/videos", controller.signal)
      .then(data => setKey(data.results.find((v: Video) => v.site === "YouTube" && v.type === "Trailer")?.key || ""))
      .catch(() => { if (!controller.signal.aborted) setKey(""); });
    return () => controller.abort();
  }, [movie.id, movie.tv, videoKey]);
  return <dialog ref={dialog} onClose={close} aria-label={movie.title + " · "+t("Trailer")}
    className="cinema-dialog" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
    <header>
      <div className="min-w-0">
        <div className="eyebrow"><i/>{t("Trailer")}</div>
        <h2>{movie.title}</h2>
      </div>
      <button aria-label={t("Close trailer")} onClick={() => dialog.current?.close()}><X size={20}/></button>
    </header>
    <div className="cinema-screen">
      {key ? <iframe title={movie.title+" · "+t("Trailer")} width="100%" height="100%" allowFullScreen
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        src={"https://www.youtube.com/embed/"+key+"?playsinline=1&rel=0&autoplay=1"}/> :
        <p role="status">{key === null ? t("Loading trailer…") : t("Trailer unavailable")}</p>}
    </div>
  </dialog>;
}

export function Shelf({movies, play}: {movies: Movie[]; play: (movie: Movie) => void}) {
  const { t } = useLanguage();
  return <div className="shelf">{movies.map(m => <article key={(m.tv ? "tv" : "movie")+m.id}>
    <div className="poster">
      <Link href={(m.tv ? "/tv/" : "/movie/")+m.id} aria-label={m.title}>
        {m.poster_path ? <Image fill sizes="(max-width: 640px) 45vw, 22vw" alt={m.title}
          src={"https://image.tmdb.org/t/p/w500"+m.poster_path}/> : m.title}
      </Link>
      <button aria-label={t("Trailer")+": "+m.title} onClick={() => play(m)}><Play size={15} fill="currentColor"/></button>
    </div>
    <div className="mt-3 flex justify-between gap-1">
      <Link className="truncate font-semibold" href={(m.tv ? "/tv/" : "/movie/")+m.id}>{m.title}</Link>
      <Save movie={m}/>
    </div>
    <div className="flex items-center gap-2 text-sm text-zinc-400">{m.tv && <span className="accent">TV</span>}{m.release_date?.slice(0,4)}
      {!!m.vote_average && <><Star size={13} fill="#ffc656" color="#ffc656"/>{m.vote_average.toFixed(1)}</>}
    </div>
  </article>)}</div>;
}
