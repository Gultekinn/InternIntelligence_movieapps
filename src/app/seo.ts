import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const origin = "https://flixor-movies.netlify.app";

export function meta(path: string, title: string, description: string, backdrop?: string): Metadata {
  const url = origin + path;
  const images = backdrop
    ? [{ url: "https://image.tmdb.org/t/p/w1280" + backdrop, alt: title }]
    : [{ url: origin + "/flixor-share.png", width: 1200, height: 630, alt: "Flixor – Movies and TV Series" }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Flixor", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export type DetailProps = { params: Promise<{ id: string }> };

export async function detailMeta(kind: "movie" | "tv", { params }: DetailProps): Promise<Metadata> {
  const { id } = await params;
  if (!/^[1-9]\d{0,11}$/.test(id)) notFound();
  const path = "/" + kind + "/" + id;
  const fallback = meta(path, kind === "tv" ? "TV Series | Flixor" : "Movie | Flixor",
    "Explore the cast, trailers and similar titles on Flixor.");
  const key = process.env.TMDB_API_KEY;
  if (!key) return fallback;
  const url = new URL("https://api.themoviedb.org/3" + path);
  url.searchParams.set("api_key", key);
  const response = await fetch(url, { next: { revalidate: 86400 }, redirect: "error",
    signal: AbortSignal.timeout(4500) }).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) return fallback;
  const data = await response.json().catch(() => null);
  const name = data?.title || data?.name;
  if (!name) return fallback;
  const year = (data.release_date || data.first_air_date || "").slice(0, 4);
  const heading = name + (year ? " (" + year + ")" : "");
  const text = data.overview?.trim() || "Explore " + heading + ", its cast, trailers and similar titles on Flixor.";
  return meta(path, heading + " | Flixor", text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, "") + "…" : text, data.backdrop_path);
}
