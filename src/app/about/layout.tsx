import { meta } from "../seo";

export const metadata = meta("/about", "About Flixor", "Learn how Flixor helps you discover movies and TV series and build a personal watchlist.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
