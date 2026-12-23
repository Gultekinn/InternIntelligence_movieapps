"use client";
import { useLanguage } from "@/components/Language";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Dices, X } from "lucide-react";
import { Save } from "./MovieControls";
import type { Movie } from "./movies";

export default function Surprise({movies}: {movies: Movie[]}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pick, setPick] = useState<Movie>();
  if (!movies.length) return null;

  function shuffle() {
    const choices = movies.length > 1 ? movies.filter(m => m.id !== pick?.id) : movies;
    setPick(choices[Math.floor(Math.random() * choices.length)]);
    dialog.current?.showModal();
  }

  return <>
    <div className="surprise-control mb-5 flex items-center justify-between gap-3">
      <button className="action text-sm" onClick={shuffle}><Dices size={19}/>{t("Surprise Me")}</button>
      <span className="text-sm text-zinc-400">{t("Choices")} · {movies.length}</span>
    </div>
    <dialog ref={dialog} aria-label={t("Your pick")} className="m-auto max-h-[90dvh] w-[92vw] max-w-lg overflow-y-auto rounded-2xl bg-zinc-900 text-white backdrop:bg-black/85">
      <button className="absolute right-3 top-3 z-10 rounded-full bg-black/75 p-2" aria-label={t("Close pick")} onClick={() => dialog.current?.close()}><X size={20}/></button>
      {pick && <>
        {(pick.backdrop_path || pick.poster_path) && <div className="relative aspect-video">
          <Image fill sizes="512px" className="object-cover" alt="" src={"https://image.tmdb.org/t/p/w780"+(pick.backdrop_path || pick.poster_path)}/>
        </div>}
        <div className="p-5 sm:p-7" aria-live="polite">
          <div className="eyebrow accent">{pick.tv ? t("TV series") : t("Movie")} · {t("Your pick")}</div>
          <h2 className="my-3">{pick.title}</h2>
          <div className="text-sm text-zinc-300">{pick.release_date?.slice(0,4)} {!!pick.vote_average && " ★ "+pick.vote_average.toFixed(1)}</div>
          <p className="my-4 line-clamp-4 text-sm leading-relaxed text-zinc-300">{pick.overview}</p>
          <div className="flex flex-wrap gap-2">
            <Link className="action" href={(pick.tv ? "/tv/" : "/movie/")+pick.id}>{t("View details")}</Link>
            <Save movie={pick} label/>
          </div>
          {movies.length > 1 && <button className="mt-5 flex items-center gap-2 text-sm font-semibold accent" onClick={shuffle}><Dices size={18}/>{t("Pick another")}</button>}
        </div>
      </>}
    </dialog>
  </>;
}
