"use client";

import { useEffect } from "react";
import Image from "next/image";
import { MovieWithShowtimes, CINEMAS } from "@/lib/types";

interface ShowtimeModalProps {
  movie: MovieWithShowtimes;
  onClose: () => void;
}

export function ShowtimeModal({ movie, onClose }: ShowtimeModalProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const groupedByCinema = movie.showtimes.reduce(
    (acc, st) => {
      const key = st.cinema.name;
      if (!acc[key]) acc[key] = [];
      acc[key].push(st);
      return acc;
    },
    {} as Record<string, typeof movie.showtimes>
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      <div
        className="relative bg-cinema-medium rounded-2xl overflow-hidden max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex gap-4 p-5 pb-3">
          {movie.posterUrl && (
            <div className="w-24 flex-shrink-0 rounded-lg overflow-hidden">
              <Image
                src={movie.posterUrl}
                alt={movie.title}
                width={96}
                height={144}
                className="w-full h-36 object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold leading-tight">{movie.title}</h2>
            <p className="text-sm text-gray-400 mt-1">
              {movie.duration > 0 && `${Math.floor(movie.duration / 60)}h${String(movie.duration % 60).padStart(2, "0")}`}
              {movie.duration > 0 && movie.genres.length > 0 && " · "}
              {movie.genres.join(", ")}
            </p>
            {movie.synopsis && (
              <p className="text-xs text-gray-500 mt-2 line-clamp-3">
                {movie.synopsis}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-gray-400 hover:text-white"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
          {Object.entries(groupedByCinema).map(([cinemaName, showtimes]) => {
            const cinema = CINEMAS.find((c) => c.name === cinemaName);
            const cinemaId = cinema?.id || showtimes[0]?.cinemaId;
            const linkUrl = movie.bookingUrls?.[cinemaId] || cinema?.url;
            return (
            <div key={cinemaName}>
              <a
                href={linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cinema-accent uppercase tracking-wide mb-2 hover:text-white transition-colors"
              >
                {cinemaName}
                <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
              <div className="flex flex-wrap gap-2">
                {showtimes
                  .sort(
                    (a, b) =>
                      new Date(a.startTime).getTime() -
                      new Date(b.startTime).getTime()
                  )
                  .map((st) => {
                    const start = new Date(st.startTime);
                    const timeStr = `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;

                    return (
                      <div
                        key={st.id}
                        className="bg-cinema-dark rounded-lg px-3 py-2 text-center min-w-[4.5rem]"
                      >
                        <p className="text-sm font-semibold">{timeStr}</p>
                        <p
                          className={`text-[10px] font-medium mt-0.5 ${
                            st.language === "VOSTFR"
                              ? "text-blue-400"
                              : st.language === "VO"
                                ? "text-purple-400"
                                : "text-green-400"
                          }`}
                        >
                          {st.language}
                          {st.is3D && " 3D"}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </div>
          );
          })}
        </div>
      </div>
    </div>
  );
}
