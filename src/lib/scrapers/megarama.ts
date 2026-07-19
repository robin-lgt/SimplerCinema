import { CinemaScraper, ScraperResult } from "./base";
import { Language } from "../types";

const MEGARAMA_BORDEAUX_SITE_ID = "EMS0565";

interface MegaramaSession {
  id: string;
  date: string; // "202607191345" format
  version: string; // "VF", "VOSTFR", "VO"
  hall_name: string;
  features: string[];
  site_id: string;
}

interface MegaramaEvent {
  id: string;
  title: string;
  duration: number;
  sessions: MegaramaSession[];
}

export class MegaramaScraper extends CinemaScraper {
  cinemaId = "megarama";

  async scrape(date: string): Promise<ScraperResult[]> {
    const results: ScraperResult[] = [];

    try {
      const res = await fetch("https://ws.ticketingcine.com/site", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Referer: "https://www.megarama.fr/bordeaux",
          Origin: "https://www.megarama.fr",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "get_prog",
          params: {},
        }),
      });

      if (!res.ok) return results;

      const data = await res.json();
      if (data.error || !data.result?.schedule?.events) return results;

      const datePrefix = date.replace(/-/g, "");

      for (const event of data.result.schedule.events as MegaramaEvent[]) {
        const sessions = event.sessions.filter(
          (s) =>
            s.site_id === MEGARAMA_BORDEAUX_SITE_ID &&
            s.date.startsWith(datePrefix)
        );

        if (sessions.length === 0) continue;

        const bookingUrl = `https://www.megarama.fr/bordeaux#showmovie?id=${event.id}`;

        const showtimes: ScraperResult["showtimes"] = sessions.map((s) => {
          const hours = parseInt(s.date.slice(8, 10));
          const minutes = parseInt(s.date.slice(10, 12));
          const startTime = new Date(
            `${date}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`
          );

          return {
            cinemaId: this.cinemaId,
            startTime: startTime.toISOString(),
            endTime: "",
            language: this.parseLanguage(s.version),
            is3D: s.features?.includes("video_3d_passive") || false,
            room: s.hall_name,
          };
        });

        results.push({ movieTitle: event.title, bookingUrl, showtimes });
      }
    } catch (error) {
      console.error(`[MegaramaScraper] Error:`, error);
    }

    return results;
  }
}
