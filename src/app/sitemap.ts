import { origin } from "./seo";

export default function sitemap() {
  return ["/", "/tv", "/about", "/blog", "/contact"].map(path => ({ url: origin + path }));
}
