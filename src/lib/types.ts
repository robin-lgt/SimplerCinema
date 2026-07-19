export interface Cinema {
  id: string;
  name: string;
  address: string;
  city: string;
  url: string;
}

export interface Movie {
  id: string;
  title: string;
  posterUrl: string | null;
  duration: number; // minutes
  genres: string[];
  synopsis: string;
  releaseDate: string;
}

export type Language = "VF" | "VOSTFR" | "VO";

export interface Showtime {
  id: string;
  movieId: string;
  cinemaId: string;
  startTime: string; // ISO datetime
  endTime: string; // ISO datetime
  language: Language;
  is3D: boolean;
  room?: string;
}

export interface MovieWithShowtimes extends Movie {
  showtimes: (Showtime & { cinema: Cinema })[];
  bookingUrls?: Record<string, string>;
}

export const CINEMAS: Cinema[] = [
  {
    id: "megarama",
    name: "Mégarama Bordeaux",
    address: "7 Quai de Queyries",
    city: "Bordeaux",
    url: "https://www.megarama.fr/bordeaux",
  },
  {
    id: "cgr-villenave",
    name: "CGR Villenave d'Ornon",
    address: "Rue du Moulineau",
    city: "Villenave-d'Ornon",
    url: "https://www.cgrcinemas.fr/villenave-d-ornon/",
  },
  {
    id: "cgr-le-francais",
    name: "CGR Le Français",
    address: "9 Rue Montesquieu",
    city: "Bordeaux",
    url: "https://www.cgrcinemas.fr/bordeaux-le-francais/",
  },
  {
    id: "ugc-gambetta",
    name: "UGC Ciné Cité Bordeaux Gambetta",
    address: "13-17 Rue Georges Bonnac",
    city: "Bordeaux",
    url: "https://www.ugc.fr/cinema.html?id=1",
  },
  {
    id: "ugc-talence",
    name: "UGC Talence",
    address: "Rue du Professeur Arnozan",
    city: "Talence",
    url: "https://www.ugc.fr/cinema.html?id=42",
  },
  {
    id: "ugc-bassins",
    name: "UGC Ciné Cité Bassins à Flot",
    address: "Zone des Bassins à Flot",
    city: "Bordeaux",
    url: "https://www.ugc.fr/cinema.html?id=57",
  },
];
