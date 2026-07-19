"use client";

import { useState, useEffect, useMemo } from "react";
import { MovieWithShowtimes, CINEMAS, Language } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { Filters } from "@/components/Filters";
import { SearchBar } from "@/components/SearchBar";

export default function Home() {
  const [movies, setMovies] = useState<MovieWithShowtimes[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [showNoShowtimes, setShowNoShowtimes] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCinemas, setSelectedCinemas] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<Language[]>([]);
  const [timeRange, setTimeRange] = useState<{ start: string; end: string }>({
    start: "",
    end: "",
  });

  useEffect(() => {
    fetchMovies();
  }, [date]);

  async function fetchMovies() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/movies?date=${date}`);
      if (!res.ok) throw new Error("Erreur lors du chargement");
      const data = await res.json();
      setMovies(data.movies);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue"
      );
    } finally {
      setLoading(false);
    }
  }

  const { moviesWithShowtimes, moviesWithoutShowtimes } = useMemo(() => {
    const filtered = movies
      .map((movie) => {
        let filteredShowtimes = movie.showtimes;

        if (selectedCinemas.length > 0) {
          filteredShowtimes = filteredShowtimes.filter((st) =>
            selectedCinemas.includes(st.cinemaId)
          );
        }

        if (selectedLanguages.length > 0) {
          filteredShowtimes = filteredShowtimes.filter((st) =>
            selectedLanguages.includes(st.language)
          );
        }

        if (timeRange.start) {
          filteredShowtimes = filteredShowtimes.filter((st) => {
            const hour = new Date(st.startTime).getHours();
            const minute = new Date(st.startTime).getMinutes();
            const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
            return timeStr >= timeRange.start;
          });
        }

        if (timeRange.end) {
          filteredShowtimes = filteredShowtimes.filter((st) => {
            const hour = new Date(st.startTime).getHours();
            const minute = new Date(st.startTime).getMinutes();
            const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
            return timeStr <= timeRange.end;
          });
        }

        return { ...movie, showtimes: filteredShowtimes };
      })
      .filter((movie) => {
        if (searchQuery) {
          return movie.title
            .toLowerCase()
            .includes(searchQuery.toLowerCase());
        }
        return true;
      });

    return {
      moviesWithShowtimes: filtered.filter((m) => m.showtimes.length > 0),
      moviesWithoutShowtimes: filtered.filter((m) => m.showtimes.length === 0),
    };
  }, [movies, searchQuery, selectedCinemas, selectedLanguages, timeRange]);

  return (
    <main className="min-h-screen">
      <header className="bg-cinema-medium/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">
              <span className="text-cinema-accent">Ciné</span>maSimpler
            </h1>
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-400">Date :</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-cinema-dark border border-white/20 rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
          </div>
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <Filters
            cinemas={CINEMAS}
            selectedCinemas={selectedCinemas}
            onCinemasChange={setSelectedCinemas}
            selectedLanguages={selectedLanguages}
            onLanguagesChange={setSelectedLanguages}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
          />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cinema-accent"></div>
            <span className="ml-4 text-gray-400">
              Chargement des séances...
            </span>
          </div>
        )}

        {error && (
          <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 text-center">
            <p className="text-red-300">{error}</p>
            <button
              onClick={fetchMovies}
              className="mt-2 text-sm text-cinema-accent hover:underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && !error && moviesWithShowtimes.length === 0 && !showNoShowtimes && (
          <p className="text-center text-gray-400 py-20">
            Aucune séance trouvée pour ces critères.
          </p>
        )}

        {!loading && !error && moviesWithShowtimes.length > 0 && (
          <>
            <p className="text-sm text-gray-400 mb-4">
              {moviesWithShowtimes.length} film{moviesWithShowtimes.length > 1 ? "s" : ""} avec séances aujourd&apos;hui
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
              {moviesWithShowtimes.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </>
        )}

        {!loading && !error && moviesWithoutShowtimes.length > 0 && (
          <div className="mt-10 border-t border-white/5 pt-6">
            <button
              onClick={() => setShowNoShowtimes(!showNoShowtimes)}
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-2"
            >
              <svg
                className={`w-3 h-3 transition-transform ${showNoShowtimes ? "rotate-90" : ""}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {moviesWithoutShowtimes.length} film{moviesWithoutShowtimes.length > 1 ? "s" : ""} en salle sans séance disponible
            </button>

            {showNoShowtimes && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4 mt-4">
                {moviesWithoutShowtimes.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
