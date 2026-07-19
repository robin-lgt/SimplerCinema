import { Showtime } from "../types";

export interface ScraperResult {
  movieTitle: string;
  bookingUrl?: string;
  showtimes: Omit<Showtime, "id" | "movieId">[];
}

export abstract class CinemaScraper {
  abstract cinemaId: string;
  abstract scrape(date: string): Promise<ScraperResult[]>;

  protected parseLanguage(text: string): "VF" | "VOSTFR" | "VO" {
    const lower = text.toLowerCase();
    if (lower.includes("vostfr") || lower.includes("vost")) return "VOSTFR";
    if (lower.includes("vo") && !lower.includes("vf")) return "VO";
    return "VF";
  }

  protected computeEndTime(startTime: string, durationMinutes: number): string {
    const start = new Date(startTime);
    start.setMinutes(start.getMinutes() + durationMinutes);
    return start.toISOString();
  }
}
