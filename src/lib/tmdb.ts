import { Movie, MovieWithShowtimes } from "./types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

function getApiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB_API_KEY is not set in environment variables");
  return key;
}

export async function getNowPlaying(): Promise<MovieWithShowtimes[]> {
  const apiKey = getApiKey();
  const allItems: { id: number }[] = [];

  for (let page = 1; page <= 2; page++) {
    const url = `${TMDB_BASE}/movie/now_playing?api_key=${apiKey}&language=fr-FR&region=FR&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) break;

    const data = await res.json();
    if (!data.results || data.results.length === 0) break;
    allItems.push(...data.results);
  }

  const details = await Promise.all(
    allItems.map((item) => getMovieDetails(item.id))
  );

  return details
    .filter((d): d is Movie => d !== null)
    .map((movie) => ({ ...movie, showtimes: [] }))
    .sort((a, b) => a.title.localeCompare(b.title, "fr"));
}

export async function searchMovie(title: string): Promise<Movie | null> {
  const apiKey = getApiKey();
  const url = `${TMDB_BASE}/search/movie?api_key=${apiKey}&language=fr-FR&query=${encodeURIComponent(title)}&region=FR`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  if (!data.results || data.results.length === 0) return null;

  const movie = data.results[0];
  const details = await getMovieDetails(movie.id);
  return details;
}

export async function getMovieDetails(tmdbId: number): Promise<Movie | null> {
  const apiKey = getApiKey();
  const url = `${TMDB_BASE}/movie/${tmdbId}?api_key=${apiKey}&language=fr-FR`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();

  return {
    id: `tmdb-${data.id}`,
    title: data.title,
    posterUrl: data.poster_path
      ? `${TMDB_IMAGE_BASE}${data.poster_path}`
      : null,
    duration: data.runtime || 0,
    genres: data.genres?.map((g: { name: string }) => g.name) || [],
    synopsis: data.overview || "",
    releaseDate: data.release_date || "",
  };
}
