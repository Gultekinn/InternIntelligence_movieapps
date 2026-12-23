"use client";
import { useLanguage } from "@/components/Language";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Movie, tmdb } from "./movies";
import { Save } from "./MovieControls";
import { interpret } from "./preferences";



export default function Assistant({tv, mobile = false}: {tv:boolean; mobile?:boolean}) {
  const { t } = useLanguage();
  const suggestions = [t("Thriller movie under 2 hours, no horror"),t("Mystery series rated 8+"),t("Funny family movies under 100 minutes")];
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [input, setInput] = useState("");
  const [labels, setLabels] = useState<string[]>([]);
  const [titles, setTitles] = useState<Movie[]>([]);
  const [message, setMessage] = useState("");
  const [offset, setOffset] = useState(0);
  useEffect(() => () => request.current?.abort(), []);

  async function ask(prompt:string) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setInput(prompt);
    setTitles([]);
    setOffset(0);
    const preferences = interpret(prompt, tv);
    setLabels(preferences.labels);
    if (preferences.labels.length < 2) {
      setMessage("Try adding a genre, year, runtime or rating. For example: comedy, 2022, 7+.");
      return;
    }
    setMessage("Finding matches…");
    try {
      const data = await tmdb(preferences.tv ? "discover/tv" : "discover/movie", controller.signal, preferences.args);
      if (controller.signal.aborted) return;
      setTitles(data.results);
      setMessage(data.results.length ? "" : "No matches. Try removing a constraint or changing the year.");
    } catch {
      if (!controller.signal.aborted) setMessage("Couldn’t reach the catalog. Please try again.");
    }
  }

  return <>
    <button aria-label={t("Ask Flixor")} onClick={() => dialog.current?.showModal()} className={mobile ? "mobile-only ai-dot" : "desktop-ai fixed bottom-5 right-[4vw] z-30 flex items-center gap-2 rounded-full border border-white/20 bg-[#ff7568] px-5 py-3 font-bold text-black shadow-xl shadow-black/50 hover:bg-white"}>
      <Sparkles size={19}/>{!mobile && t("Ask Flixor")}
    </button>
    <dialog ref={dialog} aria-label={t("AI Movie Assistant")} className="m-auto w-[94vw] max-w-xl rounded-2xl border border-white/15 bg-[#141418] text-white shadow-2xl backdrop:bg-black/80">
      <div className="max-h-[88dvh] overflow-auto p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <Sparkles className="accent"/>
          <h2 className="text-xl font-bold">{t("AI Movie Assistant")}</h2>
          <button aria-label={t("Close assistant")} className="ml-auto p-1" onClick={() => dialog.current?.close()}><X/></button>
        </div>
        <p className="mb-4 mt-2 text-sm text-zinc-400">{t("Describe your ideal movie or series. Check the filters below.")}</p>
        <form className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/30 p-2 focus-within:border-[#ff7568]"
          onSubmit={e => {e.preventDefault(); if (input.trim()) ask(input.trim());}}>
          <input className="min-w-0 flex-1 bg-transparent px-2 outline-none" aria-label={t("What would you like to watch?")} maxLength={300}
            placeholder={t("What would you like to watch?")} value={input} onChange={e => setInput(e.target.value)}/>
          <button aria-label={t("Find recommendations")} disabled={!input.trim()} className="rounded-lg bg-[#ff7568] p-2 text-black disabled:opacity-50"><ArrowUp size={20}/></button>
        </form>
        <div className="my-4 flex flex-wrap gap-2">
          {suggestions.map(text => <button key={text} onClick={() => ask(text)} className="rounded-xl border border-white/15 px-3 py-2 text-left text-xs text-zinc-300 hover:border-[#ff7568]">{text}</button>)}
        </div>
        <div aria-live="polite">
          <div className="flex flex-wrap gap-2">{labels.map(label => <span key={label} className="rounded-md bg-[#ff7568]/10 px-2 py-1 text-xs text-[#ff958b]">{t(label)}</span>)}</div>
          {message && <p className="mt-4 text-sm">{t(message)}</p>}
          {titles.slice(offset,offset+3).map(m => <article key={m.id} className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
            <Link href={(m.tv ? "/tv/" : "/movie/")+m.id} className="flex min-w-0 flex-1 items-center gap-3">
              {m.poster_path && <Image src={"https://image.tmdb.org/t/p/w185"+m.poster_path} width={60} height={90} className="rounded-md" alt=""/>}
              <div className="min-w-0">
                <h3 className="font-bold">{m.title}</h3>
                <p className="text-xs text-zinc-400">{m.release_date?.slice(0,4)} · ★ {m.vote_average?.toFixed(1)}</p>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-300">{m.overview}</p>
              </div>
            </Link>
            <Save movie={m}/>
          </article>)}
        </div>
        {titles.length > 3 && <button className="accent mt-4 text-sm font-semibold" onClick={() => setOffset(offset+3 >= titles.length ? 0 : offset+3)}>
          {offset+3 >= titles.length ? t("Back to first picks") : t("Show more picks")}
        </button>}
        <p className="mt-5 text-xs text-zinc-400">{t("Local genre matching · TMDB recommendations · 30+ votes")}</p>
      </div>
    </dialog>
  </>;
}
