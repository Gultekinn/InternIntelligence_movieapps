"use client";
import { useLanguage } from "@/components/Language";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Play, Star, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Movie, tmdb } from "@/components/movies";
import { Save, Shelf, Trailer } from "@/components/MovieControls";

type Clip = { key: string; type: string; site: string; name: string };
type Actor = { credit_id: string; name: string; character: string; profile_path: string | null };
type Season = { season_number: number; name: string; episode_count: number };
type Episode = { id: number; episode_number: number; name: string; overview: string; still_path?: string; runtime?: number; air_date?: string };

type Details = Movie & {
  seasons?: Season[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  created_by?: {name:string}[];
  runtime: number;
  genres: { id: number; name: string }[];
  vote_count: number;
  credits?: { cast: Actor[]; crew: { job: string; name: string }[] };
  videos?: { results: Clip[] };
  recommendations?: { results: Movie[] };
};

export default function TitleDetails({tv = false}: {tv?:boolean}) {
  const id = useParams<{ id: string }>()?.id;
  if (!id) return null;
  return <DetailsView tv={tv} key={id} id={id}/>;
}

function DetailsView({ id, tv }: { id: string; tv:boolean }) {
  const { t, lang } = useLanguage();
  const [movie, setMovie] = useState<Details | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [player, setPlayer] = useState<{ movie: Movie; videoKey?: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    tmdb((tv ? "tv/" : "movie/") + encodeURIComponent(id), controller.signal, {
      append_to_response: "credits,videos,recommendations"
    }).then(setMovie).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [id, retry, tv]);

  const back = <Link href={tv ? "/tv" : "/"} className="inline-flex items-center gap-2 text-sm font-semibold hover:underline">
    <ArrowLeft size={17}/>{t("Back to")} · {tv ? t("TV Series") : t("Movies")}
  </Link>;
  if (error) return <section className="hero">{back}<h1>{t("Title unavailable")}</h1>
    <button className="action" onClick={() => setRetry(n => n+1)}>{t("Try again")}</button>
  </section>;
  if (!movie) return <div className="hero animate-pulse bg-zinc-900" role="status">{t("Loading title…")}</div>;

  const cast = movie.credits?.cast.slice(0,10) ?? [];
  const director = tv ? movie.created_by?.map(p => p.name).join(", ") : movie.credits?.crew.filter(p => p.job === "Director").map(p => p.name).join(", ");
  const videos = movie.videos?.results.filter(v => v.site === "YouTube") ?? [];
  const trailer = videos.find(v => v.type === "Trailer");
  const similar = movie.recommendations?.results.slice(0,6) ?? [];
  const art = movie.backdrop_path || movie.poster_path;
  const { id: movieId, title, poster_path, release_date, vote_average } = movie;
  const summary = { tv, id: movieId, title, poster_path, release_date, vote_average };

  return <>
    <section className="hero">
      {art && <Image priority fill sizes="100vw" alt="" src={"https://image.tmdb.org/t/p/original"+art}/>}
      <div className="relative max-w-2xl">
        {back}
        <h1>{title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
          {!!movie.vote_count && <span className="flex items-center gap-1">
            <Star size={16} color="#ffc656" fill="#ffc656"/>{vote_average?.toFixed(1)}
            <span className="text-zinc-300">({movie.vote_count.toLocaleString(lang)} {t("votes")})</span>
          </span>}
          {release_date && <time dateTime={release_date}>{release_date}</time>}
          {tv && <span>{movie.number_of_seasons} {t("seasons")} · {movie.number_of_episodes} {t("episodes")}</span>}
          {movie.runtime > 0 && <span>{Math.floor(movie.runtime/60)}{t("h")} {movie.runtime%60} {t("min")}</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {movie.genres.map(g => <span className="rounded-full border border-white/30 bg-black/40 px-3 py-1 text-xs" key={g.id}>{t(g.name)}</span>)}
        </div>
        <div className="my-5 max-w-xl leading-relaxed text-zinc-100">{movie.overview}</div>
        {director && <div className="mb-6 text-sm">{tv ? t("Created by") : t("Directed by")} <strong>{director}</strong></div>}
        <div className="flex flex-wrap gap-3">
          {trailer && <button className="action" onClick={() => setPlayer({movie: summary, videoKey: trailer.key})}>
            <Play size={17} fill="currentColor"/>{t("Play trailer")}
          </button>}
          <Save movie={summary} label/>
        </div>
      </div>
    </section>
    {tv && !!movie.seasons?.length && <Episodes id={movie.id} seasons={movie.seasons}/>}
    {cast.length > 0 && <section className="catalog">
      <h2 className="mb-5">{t("Cast")}</h2>
      <ul className="flex gap-5 overflow-x-auto pb-4">
        {cast.map(actor => <li key={actor.credit_id} className="w-28 shrink-0 sm:w-36">
          <div className="relative mb-3 grid aspect-[4/5] place-items-center overflow-hidden rounded-xl bg-zinc-900">
            {actor.profile_path ? <Image fill sizes="144px" className="object-cover object-top" alt=""
              src={"https://image.tmdb.org/t/p/w185"+actor.profile_path}/> : <UserRound size={32}/>}
          </div>
          <strong>{actor.name}</strong>
          <div className="text-sm text-zinc-400">{actor.character}</div>
        </li>)}
      </ul>
    </section>}
    {videos.length > 0 && <section className="catalog">
      <h2 className="mb-5">{t("Videos")}</h2>
      <div className="flex gap-5 overflow-x-auto pb-4">
        {videos.map(v => <button key={v.key} className="w-64 shrink-0 text-left sm:w-80"
          onClick={() => setPlayer({movie: {...summary, title: v.name}, videoKey: v.key})}>
          <span className="relative mb-3 grid aspect-video place-items-center overflow-hidden rounded-xl bg-zinc-900">
            <Image fill sizes="320px" className="object-cover opacity-70" alt="" src={"https://img.youtube.com/vi/"+v.key+"/0.jpg"}/>
            <Play className="relative" fill="white"/>
          </span>
          <span className="block truncate font-semibold">{v.name}</span>
        </button>)}
      </div>
    </section>}
    {similar.length > 0 && <section className="catalog">
      <h2 className="mb-5">{t("More like this")}</h2>
      <Shelf movies={similar} play={movie => setPlayer({movie})}/>
    </section>}
    {player && <Trailer {...player} close={() => setPlayer(null)}/>}
  </>;
}

function Episodes({id, seasons}: {id:number; seasons:Season[]}) {
  const { t } = useLanguage();
  const [season, select] = useState((seasons.find(s => s.season_number > 0) ?? seasons[0]).season_number);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    tmdb("tv/"+id+"/season/"+season, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setEpisodes(data.episodes ?? []);
          setState("ready");
        }
      })
      .catch(() => { if (!controller.signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [id, season, retry]);

  return <section className="catalog">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2>{t("Episodes")}</h2>
      <select aria-label={t("Season")} value={season} onChange={e => select(Number(e.target.value))}>
        {seasons.map(s => <option key={s.season_number} value={s.season_number}>{s.name.replace(/^Season /, t("Season")+" ")} · {s.episode_count}</option>)}
      </select>
    </div>
    {state === "error" && <button className="action secondary" onClick={() => setRetry(n => n+1)}>{t("Retry episodes")}</button>}
    {state === "loading" && <p role="status">{t("Loading episodes…")}</p>}
    {state === "ready" && (!episodes.length ? <p>{t("No episodes available yet.")}</p> :
      <ol className="grid gap-5 lg:grid-cols-2">
        {episodes.map(e => <li key={e.id} className="flex items-start gap-4 border-b border-white/10 pb-5">
          <div className="relative aspect-video w-1/3 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
            {e.still_path && <Image fill sizes="(max-width: 900px) 30vw, 16vw" className="object-cover" alt=""
              src={"https://image.tmdb.org/t/p/w300"+e.still_path}/>}
          </div>
          <div>
            <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
              <span className="accent">{t("EP")} {e.episode_number}</span>{e.air_date}
              {!!e.runtime && <span>{e.runtime} {t("min")}</span>}
            </div>
            <h3 className="my-1 font-semibold">{e.name}</h3>
            {e.overview && <details className="text-sm text-zinc-400">
              <summary className="cursor-pointer hover:text-white">{t("Synopsis")}</summary>
              <p className="mt-2">{e.overview}</p>
            </details>}
          </div>
        </li>)}
      </ol>)}
  </section>;
}
