"use client";

import { Cinema, Language } from "@/lib/types";

interface FiltersProps {
  cinemas: Cinema[];
  selectedCinemas: string[];
  onCinemasChange: (cinemas: string[]) => void;
  selectedLanguages: Language[];
  onLanguagesChange: (languages: Language[]) => void;
  timeRange: { start: string; end: string };
  onTimeRangeChange: (range: { start: string; end: string }) => void;
}

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "VF", label: "VF" },
  { value: "VOSTFR", label: "VOSTFR" },
  { value: "VO", label: "VO" },
];

export function Filters({
  cinemas,
  selectedCinemas,
  onCinemasChange,
  selectedLanguages,
  onLanguagesChange,
  timeRange,
  onTimeRangeChange,
}: FiltersProps) {
  function toggleCinema(cinemaId: string) {
    if (selectedCinemas.includes(cinemaId)) {
      onCinemasChange(selectedCinemas.filter((id) => id !== cinemaId));
    } else {
      onCinemasChange([...selectedCinemas, cinemaId]);
    }
  }

  function toggleLanguage(lang: Language) {
    if (selectedLanguages.includes(lang)) {
      onLanguagesChange(selectedLanguages.filter((l) => l !== lang));
    } else {
      onLanguagesChange([...selectedLanguages, lang]);
    }
  }

  const hasActiveFilters =
    selectedCinemas.length > 0 ||
    selectedLanguages.length > 0 ||
    timeRange.start ||
    timeRange.end;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 uppercase tracking-wide mr-1">
          Cinémas :
        </span>
        {cinemas.map((cinema) => (
          <button
            key={cinema.id}
            onClick={() => toggleCinema(cinema.id)}
            className={`btn-filter ${
              selectedCinemas.includes(cinema.id)
                ? "btn-filter-active"
                : "btn-filter-inactive"
            }`}
          >
            {cinema.name.replace("UGC Ciné Cité ", "").replace("Méga ", "")}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 uppercase tracking-wide mr-1">
          Langue :
        </span>
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            onClick={() => toggleLanguage(lang.value)}
            className={`btn-filter ${
              selectedLanguages.includes(lang.value)
                ? "btn-filter-active"
                : "btn-filter-inactive"
            }`}
          >
            {lang.label}
          </button>
        ))}

        <span className="text-xs text-gray-400 uppercase tracking-wide ml-4 mr-1">
          Horaire :
        </span>
        <input
          type="time"
          value={timeRange.start}
          onChange={(e) =>
            onTimeRangeChange({ ...timeRange, start: e.target.value })
          }
          className="bg-cinema-dark border border-white/20 rounded px-2 py-1 text-sm w-24"
          placeholder="Début"
        />
        <span className="text-gray-500">—</span>
        <input
          type="time"
          value={timeRange.end}
          onChange={(e) =>
            onTimeRangeChange({ ...timeRange, end: e.target.value })
          }
          className="bg-cinema-dark border border-white/20 rounded px-2 py-1 text-sm w-24"
          placeholder="Fin"
        />
      </div>

      {hasActiveFilters && (
        <button
          onClick={() => {
            onCinemasChange([]);
            onLanguagesChange([]);
            onTimeRangeChange({ start: "", end: "" });
          }}
          className="text-xs text-cinema-accent hover:underline"
        >
          Effacer tous les filtres
        </button>
      )}
    </div>
  );
}
