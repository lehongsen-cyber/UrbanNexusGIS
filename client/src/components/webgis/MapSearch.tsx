/**
 * Triết lý “Bản đồ quy hoạch điều hành”: tra cứu là một thao tác nhanh, hiển thị
 * đúng loại đối tượng và đưa người dùng về vị trí phân tích trong một lần chọn.
 */
import { Landmark, MapPin, Route, Search, Star, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export interface MapSearchEntry {
  id: string;
  name: string;
  secondary: string;
  kind: "route" | "station" | "province";
  layerId: string;
  center?: [latitude: number, longitude: number];
  zoom?: number;
  provinceCode?: string;
}

interface MapSearchProps {
  entries: MapSearchEntry[];
  favoriteIds: string[];
  onSelect: (entry: MapSearchEntry) => void;
  onToggleFavorite: (entry: MapSearchEntry) => void;
}

function normalized(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();
}

export default function MapSearch({ entries, favoriteIds, onSelect, onToggleFavorite }: MapSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const results = useMemo(() => {
    const term = normalized(query.trim());
    if (!term) return [];
    const resultLimit = term.length < 3 ? 12 : 24;
    return entries
      .filter((entry) => normalized(`${entry.name} ${entry.secondary}`).includes(term))
      .slice(0, resultLimit);
  }, [entries, query]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const choose = (entry: MapSearchEntry) => {
    setQuery(entry.name);
    setOpen(false);
    onSelect(entry);
  };

  return (
    <div className="map-search" ref={rootRef}>
      <Search size={15} aria-hidden="true" />
      <input
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && results[0]) choose(results[0]);
          if (event.key === "Escape") setOpen(false);
        }}
        placeholder="Tìm tỉnh/thành, tuyến hoặc nhà ga"
        aria-label="Tìm tỉnh/thành, tuyến Metro hoặc nhà ga"
      />
      {query && (
        <button type="button" onClick={() => { setQuery(""); setOpen(false); }} aria-label="Xóa tìm kiếm">
          <X size={13} />
        </button>
      )}
      {open && query && (
        <div className="map-search-results" role="listbox">
          {results.length ? results.map((entry) => {
            const Icon = entry.kind === "station" ? MapPin : entry.kind === "province" ? Landmark : Route;
            const isFavorite = favoriteIds.includes(entry.id);
            return (
              <div className="map-search-result" key={entry.id} role="option">
                <button type="button" className="search-result-main" onClick={() => choose(entry)}>
                  <span className={`search-result-icon is-${entry.kind}`}><Icon size={15} /></span>
                  <span><strong>{entry.name}</strong><small>{entry.secondary}</small></span>
                </button>
                <button
                  type="button"
                  className={`search-favorite ${isFavorite ? "is-active" : ""}`}
                  onClick={() => onToggleFavorite(entry)}
                  aria-label={isFavorite ? `Bỏ ${entry.name} khỏi yêu thích` : `Thêm ${entry.name} vào yêu thích`}
                >
                  <Star size={14} fill={isFavorite ? "currentColor" : "none"} />
                </button>
              </div>
            );
          }) : (
            <div className="search-empty">Không tìm thấy tỉnh/thành, tuyến hoặc nhà ga phù hợp.</div>
          )}
        </div>
      )}
    </div>
  );
}
