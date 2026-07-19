import { NextRequest, NextResponse } from "next/server";
import { getNowPlaying, searchMovie } from "@/lib/tmdb";
import { scrapeAllShowtimes, ScraperResult } from "@/lib/scrapers";
import { MovieWithShowtimes, CINEMAS } from "@/lib/types";

function normalize(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findMovie(
  scraperTitle: string,
  movies: MovieWithShowtimes[]
): MovieWithShowtimes | undefined {
  const norm = normalize(scraperTitle);
  return (
    movies.find((m) => normalize(m.title) === norm) ||
    movies.find((m) => normalize(m.title).includes(norm) || norm.includes(normalize(m.title)))
  );
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const date =
    searchParams.get("date") || new Date().toISOString().split("T")[0];

  try {
    const [movies, scraped] = await Promise.all([
      getNowPlaying(),
      scrapeAllShowtimes(date).catch((): ScraperResult[] => []),
    ]);

    let showtimeCounter = 0;
    const unmatchedResults: ScraperResult[] = [];

    for (const result of scraped) {
      const movie = findMovie(result.movieTitle, movies);
      if (movie) {
        addShowtimes(movie, result, showtimeCounter);
        showtimeCounter += result.showtimes.length;
      } else {
        unmatchedResults.push(result);
      }
    }

    // Group unmatched by normalized title, look up on TMDB
    const unmatchedGroups: { title: string; results: ScraperResult[] }[] = [];
    const seenNorm = new Set<string>();
    for (const result of unmatchedResults) {
      const key = normalize(result.movieTitle);
      const group = unmatchedGroups.find((g) => normalize(g.title) === key);
      if (group) {
        group.results.push(result);
      } else {
        unmatchedGroups.push({ title: result.movieTitle, results: [result] });
      }
    }

    const lookups = await Promise.all(
      unmatchedGroups.map((g) => searchMovie(g.title))
    );

    for (let i = 0; i < unmatchedGroups.length; i++) {
      const movieInfo = lookups[i];
      if (!movieInfo) continue;

      // Check if this TMDB result already exists in our list
      const existing = movies.find((m) => m.id === movieInfo.id);
      const target: MovieWithShowtimes = existing || { ...movieInfo, showtimes: [] };
      if (!existing) movies.push(target);

      for (const result of unmatchedGroups[i].results) {
        addShowtimes(target, result, showtimeCounter);
        showtimeCounter += result.showtimes.length;
      }
    }

    return NextResponse.json({ movies, date });
  } catch (error) {
    console.error("Error fetching movies:", error);
    return NextResponse.json(
      { error: "Failed to fetch movie data" },
      { status: 500 }
    );
  }
}

function addShowtimes(
  movie: MovieWithShowtimes,
  result: ScraperResult,
  startCounter: number
) {
  if (result.bookingUrl && result.showtimes.length > 0) {
    const cinemaId = result.showtimes[0].cinemaId;
    if (!movie.bookingUrls) movie.bookingUrls = {};
    movie.bookingUrls[cinemaId] = result.bookingUrl;
  }

  for (let i = 0; i < result.showtimes.length; i++) {
    const st = result.showtimes[i];
    const endTime = st.endTime || computeEndTime(st.startTime, movie.duration || 120);
    movie.showtimes.push({
      id: `st-${startCounter + i + 1}`,
      movieId: movie.id,
      cinemaId: st.cinemaId,
      startTime: st.startTime,
      endTime,
      language: st.language,
      is3D: st.is3D,
      room: st.room,
      cinema: CINEMAS.find((c) => c.id === st.cinemaId)!,
    });
  }
}

function computeEndTime(startTime: string, durationMinutes: number): string {
  const start = new Date(startTime);
  start.setMinutes(start.getMinutes() + durationMinutes);
  return start.toISOString();
}
