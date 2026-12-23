import { NextRequest } from "next/server";

const endpoints = [
  /^(search|discover)\/(movie|tv)$/,
  /^genre\/(movie|tv)\/list$/,
  /^trending\/(movie|tv)\/week$/,
  /^(movie|tv)\/\d+(\/(images|videos))?$/,
  /^tv\/\d+\/season\/\d+$/,
];

const filters = new Set([
  "language", "query", "page", "sort_by", "include_image_language",
  "with_genres", "without_genres", "vote_count.gte", "vote_average.gte",
  "primary_release_year", "first_air_date_year", "primary_release_date.gte",
  "first_air_date.gte", "with_runtime.gte", "with_runtime.lte",
]);

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join("/");
  if (!endpoints.some(pattern => pattern.test(path))) {
    return Response.json({ error: "Unknown endpoint" }, { status: 404 });
  }
  const key = process.env.TMDB_API_KEY?.trim();
  if (!key) return Response.json({ error: "TMDB is not configured" }, { status: 503 });

  const url = new URL("https://api.themoviedb.org/3/" + path);
  for (const [name, value] of request.nextUrl.searchParams) {
    if (filters.has(name) || (name === "append_to_response" && value === "credits,videos,recommendations")) {
      url.searchParams.set(name, value);
    } else {
      return Response.json({ error: "Unsupported parameter" }, { status: 400 });
    }
  }
  url.searchParams.set("api_key", key);
  try {
    const result = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000) });
    if (result.ok) return Response.json(await result.json());
    return Response.json({ error: "TMDB request failed" }, { status: result.status });
  } catch {
    return Response.json({ error: "TMDB unavailable" }, { status: 502 });
  }
}
