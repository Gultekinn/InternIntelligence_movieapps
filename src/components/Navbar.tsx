"use client";
import { useLanguage } from "@/components/Language";
import Assistant from "./Assistant";
import LanguageMenu from "./LanguageMenu";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Film, Tv, Bookmark, Search, X, Clapperboard } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { tmdb, Movie } from "./movies";

export default function Navbar() {
  const { t } = useLanguage();
  const path = usePathname();
  const tv = path === "/tv" || !!path?.startsWith("/tv/");
  const base = tv ? "/tv" : "/";
  const router = useRouter();
  const params = useSearchParams();
  const active = params?.get("q") || "";
  const [mobileSearch, setMobileSearch] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [watching, setWatching] = useState(false);
  useEffect(() => {
    const section = document.getElementById("watchlist");
    if (!section) { setWatching(false); return; }
    const observer = new IntersectionObserver(([entry]) => setWatching(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, [path, active]);
  const [query, setQuery] = useState(active);
  useEffect(() => { setHits([]); setQuery(active); setOpen(false); setMobileSearch(false); }, [active, path]);
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<Movie[]>([]);
  const [status, setStatus] = useState("");
  const term = query.trim();

  useEffect(() => {
    if (!open || term.length < 1) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await tmdb(tv ? "search/tv" : "search/movie", controller.signal, {query: term});
        setHits(data.results.slice(0, 6));
        setStatus(data.results.length ? "" : "No matches found");
      } catch {
        if (!controller.signal.aborted) setStatus("Search unavailable");
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term, open, tv]);

  return <><header className="topbar">
    <Link className="brand" href="/"><Clapperboard size={30}/>Flixor</Link>
    <nav className="flex items-center gap-5">
      <Link className={path === "/" ? "accent" : ""} href="/">{t("Movies")}</Link>
      <Link className={tv ? "accent" : ""} href="/tv">{t("TV Series")}</Link>
      <Link href="/#watchlist" className="flex items-center gap-2"><Bookmark size={17}/>{t("Watchlist")}</Link>
    </nav>
    <form role="search" className={mobileSearch ? "finder expanded" : "finder"} onSubmit={e => {
      e.preventDefault();
      const next = new URLSearchParams(path === base ? params?.toString() : "");
      if (term) next.set("q", term);
      else next.delete("q");
      setOpen(false);
      setMobileSearch(false);
      input.current?.blur();
      const url = base + "?" + next.toString() + "#catalog";
      if (path !== base) router.push(url);
      else {
        window.history.pushState(null, "", url);
        requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView());
      }
    }} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }} onKeyDown={e => { if (e.key === "Escape") { setOpen(false); setMobileSearch(false); } }}>
      <Search size={19}/>
      <input ref={input} type="search" aria-label={tv ? t("Search TV series") : t("Search movies")} placeholder={tv ? t("Search TV series") + "…" : t("Search movies") + "…"} value={query}
        onFocus={() => setOpen(true)} onChange={e => {
          if (term !== e.target.value.trim()) { setHits([]); setStatus("Searching…"); }
          setQuery(e.target.value); setOpen(true);
        }}/>
      <button type="button" className="mobile-only" aria-label={t("Close search")} onClick={() => {setMobileSearch(false); setOpen(false);}}><X size={19}/></button>
      {open && term.length >= 1 && <div className="hits">
        <button type="button" aria-label={t("Close search")} className="float-right p-2" onClick={() => setOpen(false)}><X size={17}/></button>
        <span role="status">{t(status)}</span>
        {hits.map(m => <Link key={m.id} href={(tv ? "/tv/" : "/movie/")+m.id} onClick={() => setOpen(false)}>
          {m.title} <small>{m.release_date?.slice(0,4)}</small>
        </Link>)}
        <button className="block w-full border-t border-white/10 p-3 text-left font-semibold accent">{t("View all results →")}</button>
      </div>}
    </form>
    <LanguageMenu/>
    <Assistant key={base} tv={tv} mobile/>
  </header>
  <nav className="mobile-dock" aria-label={t("Navigation")}>
    <Link href="/" className={!watching && !mobileSearch && (path === "/" || path?.startsWith("/movie/")) ? "accent" : ""} onClick={() => setMobileSearch(false)}><Film/>{t("Movies")}</Link>
    <Link href="/tv" className={!watching && !mobileSearch && tv ? "accent" : ""} onClick={() => setMobileSearch(false)}><Tv/>{t("TV Series")}</Link>
    <button className={mobileSearch ? "accent" : ""} aria-expanded={mobileSearch} onClick={() => {
      setMobileSearch(!mobileSearch);
      if (!mobileSearch) requestAnimationFrame(() => input.current?.focus());
    }}><Search/>{t("Search")}</button>
    <Link href={base+"#watchlist"} className={watching && !mobileSearch ? "accent" : ""} onClick={() => setMobileSearch(false)}><Bookmark/>{t("Watchlist")}</Link>
  </nav></>;
}
