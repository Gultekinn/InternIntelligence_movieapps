# Flixor — Project Update 🎬

**[Try the updated Flixor on Netlify](https://flixor-movies.netlify.app/)** · [Browse TV series](https://flixor-movies.netlify.app/tv) · [View the updated source](https://github.com/Gultekinn/InternIntelligence_movieapps/tree/feature/new-design)

I first built Flixor a year ago during my internship at InternIntelligence. I designed the interface and implemented the original movie search, genre filters, trailers and favorites myself. A year later, I revisited the project with AI-assisted development to redesign the experience and expand it to TV series.

[![Flixor — Find your next watch](https://raw.githubusercontent.com/Gultekinn/InternIntelligence_movieapps/feature/new-design/public/flixor-share.png)](https://flixor-movies.netlify.app/)

## Screenshots

### Desktop

[![Flixor on desktop with a featured movie, mood filters and the weekly Top 10](docs/screenshots/desktop.jpg)](https://flixor-movies.netlify.app/)

### Mobile

| TV series | Series details | Ask Flixor |
| :---: | :---: | :---: |
| ![Featured series and mobile navigation](docs/screenshots/tv.jpg) | ![Eshref Tek overview, rating and trailer controls](docs/screenshots/details.jpg) | ![Mystery series recommendations rated 8 or higher](docs/screenshots/assistant.jpg) |

## What's new in this update?

| Feature | Original version | Updated version |
| --- | --- | --- |
| Discovery | Popular movies | Movies and TV series, weekly Top 10, mood filters and Surprise Me |
| Search | Movie titles and genres | Search within movies or series and filter by genre, year and rating |
| Details | Movie summaries and trailers | Cast, recommendations, seasons and episodes |
| Design | Movie grid and featured title | Burgundy and gold theme, cinematic previews and mobile bottom navigation |
| Saved titles | Favorite movies | One watchlist for movies and shows, saved in your browser without an account |

**Ask Flixor** helps you choose what to watch. Try *“Comedy movies under 100 minutes”*. It uses local rules to turn your request into TMDB filters, so you don't need an AI API key.

The interface supports **Azerbaijani, English, Turkish and Russian**. Each title also has its own link preview. Try [Interstellar](https://flixor-movies.netlify.app/movie/157336) or [Breaking Bad](https://flixor-movies.netlify.app/tv/1396).

## Compare the two versions

| Version | Live demo | Source |
| --- | --- | --- |
| **Updated Flixor** | [Netlify](https://flixor-movies.netlify.app/) | [feature/new-design](https://github.com/Gultekinn/InternIntelligence_movieapps/tree/feature/new-design) |
| Original internship project | [Vercel](https://intern-intelligence-movieapps.vercel.app/) | [v1.0.0](https://github.com/Gultekinn/InternIntelligence_movieapps/tree/v1.0.0) |

## Run the updated version locally

The default branch still contains the original application. Clone the redesign branch to run the version deployed on Netlify.

```bash
git clone --branch feature/new-design https://github.com/Gultekinn/InternIntelligence_movieapps.git
cd InternIntelligence_movieapps
npm ci
```

Create a `.env.local` file in the project root with your [TMDB API key](https://www.themoviedb.org/settings/api).

```dotenv
TMDB_API_KEY=your_tmdb_v3_api_key
```

Run `npm run dev` and open [localhost:3000](http://localhost:3000). For a production build, run `npm run build` followed by `npm start`.

The updated app uses **Next.js 15 App Router, React 19, TypeScript, Tailwind CSS and Redux Toolkit**. Its server routes handle TMDB requests. Keep the key out of Git and use the same server-only variable in Netlify. Never prefix it with `NEXT_PUBLIC_`.

## Credits

Movie and TV data and images come from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
