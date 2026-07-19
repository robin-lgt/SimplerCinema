import * as cheerio from "cheerio";
import { CinemaScraper, ScraperResult } from "./base";
import { Language } from "../types";

export class UGCScraper extends CinemaScraper {
  cinemaId: string;
  private cinemaCode: string;

  constructor(cinemaId: string, cinemaCode: string) {
    super();
    this.cinemaId = cinemaId;
    this.cinemaCode = cinemaCode;
  }

  async scrape(date: string): Promise<ScraperResult[]> {
    const results: ScraperResult[] = [];

    try {
      const res = await fetch(
        `https://www.ugc.fr/showingsCinemaAjaxAction!getShowingsForCinemaPage.action?cinemaId=${this.cinemaCode}&date=${date}`
      );
      if (!res.ok) return results;

      const html = await res.text();
      const $ = cheerio.load(html);

      $(".slider-item").each((_, el) => {
        const title = $(el).find(".color--dark-blue").first().text().trim();
        if (!title) return;

        const filmHref = $(el).find("a[href*='film_']").first().attr("href") || "";
        const bookingUrl = filmHref ? `https://www.ugc.fr/${filmHref}` : undefined;

        const showtimes: ScraperResult["showtimes"] = [];

        $(el)
          .find(".screening-time-start")
          .each((_, showtimeEl) => {
            const timeText = $(showtimeEl).text().trim();
            const timeMatch = timeText.match(/(\d{1,2}):(\d{2})/);
            if (!timeMatch) return;

            const hours = parseInt(timeMatch[1]);
            const minutes = parseInt(timeMatch[2]);

            const parent = $(showtimeEl).closest(".screening-detail, .row, .d-flex").length
              ? $(showtimeEl).closest(".screening-detail, .row, .d-flex")
              : $(showtimeEl).parent();

            const langText = parent.find(".screening-lang").text().trim();
            const roomText = parent.find("[class*=screening-r]").text().trim();
            const is3D = parent.text().toLowerCase().includes("3d");

            const startTime = new Date(
              `${date}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`
            );

            showtimes.push({
              cinemaId: this.cinemaId,
              startTime: startTime.toISOString(),
              endTime: "",
              language: this.parseLanguage(langText),
              is3D,
              room: roomText || undefined,
            });
          });

        if (showtimes.length > 0) {
          results.push({ movieTitle: title, bookingUrl, showtimes });
        }
      });
    } catch (error) {
      console.error(`[UGCScraper:${this.cinemaId}] Error:`, error);
    }

    return results;
  }
}
