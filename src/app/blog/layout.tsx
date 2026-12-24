import { meta } from "../seo";

export const metadata = meta("/blog", "Movie Blog | Flixor", "Browse film highlights and discover movies to add to your watchlist.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
