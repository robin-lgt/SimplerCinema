"use client";

import { useState } from "react";
import Image from "next/image";
import { MovieWithShowtimes } from "@/lib/types";
import { ShowtimeModal } from "./ShowtimeModal";

interface MovieCardProps {
  movie: MovieWithShowtimes;
}

export function MovieCard({ movie }: MovieCardProps) {
  const [showModal, setShowModal] = useState(false);
  const hasShowtimes = movie.showtimes.length > 0;

  return (
    <>
      <div
        className={`group relative cursor-pointer ${!hasShowtimes ? "opacity-40" : ""}`}
        onClick={() => hasShowtimes && setShowModal(true)}
      >
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-cinema-medium">
          {movie.posterUrl ? (
            <Image
              src={movie.posterUrl}
              alt={movie.title}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 200px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
              Pas d&apos;affiche
            </div>
          )}

          {hasShowtimes && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
              <div className="text-sm">
                <p className="font-medium">{movie.showtimes.length} séance{movie.showtimes.length > 1 ? "s" : ""}</p>
                <p className="text-gray-300 text-xs">
                  {Array.from(new Set(movie.showtimes.map((s) => s.cinema.name.replace("UGC Ciné Cité ", "UGC ").replace("Mégarama ", "Méga. ")))).join(" · ")}
                </p>
              </div>
            </div>
          )}

          {!hasShowtimes && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="bg-black/70 text-gray-400 text-xs px-2 py-1 rounded">
                Pas de séance
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 px-0.5">
          <h3 className="text-sm font-medium leading-tight line-clamp-2">
            {movie.title}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {movie.duration > 0 && `${Math.floor(movie.duration / 60)}h${String(movie.duration % 60).padStart(2, "0")}`}
            {movie.duration > 0 && movie.genres.length > 0 && " · "}
            {movie.genres.slice(0, 2).join(", ")}
          </p>
        </div>
      </div>

      {showModal && (
        <ShowtimeModal movie={movie} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
