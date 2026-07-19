import { MegaramaScraper } from "./megarama";
import { UGCScraper } from "./ugc";
import { CinemaScraper, ScraperResult } from "./base";

export type { ScraperResult } from "./base";

const scrapers: CinemaScraper[] = [
  new MegaramaScraper(),
  new UGCScraper("ugc-gambetta", "1"),
  new UGCScraper("ugc-talence", "42"),
  new UGCScraper("ugc-bassins", "57"),
];

export async function scrapeAllShowtimes(
  date: string
): Promise<ScraperResult[]> {
  const allResults: ScraperResult[] = [];

  const scraperResults = await Promise.allSettled(
    scrapers.map((scraper) => scraper.scrape(date))
  );

  for (const result of scraperResults) {
    if (result.status === "fulfilled") {
      allResults.push(...result.value);
    }
  }

  return allResults;
}
