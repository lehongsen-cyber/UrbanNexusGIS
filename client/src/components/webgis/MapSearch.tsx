/**
 * Triết lý “Bản đồ quy hoạch điều hành”: tra cứu là một thao tác nhanh, hiển thị
 * đúng loại đối tượng và đưa người dùng về vị trí phân tích trong một lần chọn.
 */
import { MapPin, Route, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export interface MapSearchEntry {
  id: string;
  name: string;
  secondary: string;
  kind: "route" | "station";
  layerId: string;
  center?: [latitude: number, longitude: number];
}

interface MapSearchProps {
  entries: MapSearchEntry[];
  onSelect: (entry: MapSearchEntry) => void;
}

function normalized(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();
}

export default function MapSearch({ entries, onSelect }: MapSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const results = useMemo(() => {
    const term = normalized(query.trim());
    if (!term) return [];
    return entries
      .filter((entry) => normalized(`${entry.name} ${entry.secondary}`).includes(term))
      .slice(0, 8);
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
        placeholder="Tìm tuyến hoặc nhà ga"
        aria-label="Tìm tuyến Metro hoặc nhà ga"
      />
      {query && (
        <button type="button" onClick={() => { setQuery(""); setOpen(false); }} aria-label="Xóa tìm kiếm">
          <X size={13} />
        </button>
      )}
      {open && query && (
        <div className="map-search-results" role="listbox">
          {results.length ? results.map((entry) => {
            const Icon = entry.kind === "station" ? MapPin : Route;
            return (
              <button type="button" key={entry.id} role="option" onClick={() => choose(entry)}>
                <span className={`search-result-icon is-${entry.kind}`}><Icon size={15} /></span>
                <span><strong>{entry.name}</strong><small>{entry.secondary}</small></span>
              </button>
            );
          }) : (
            <div className="search-empty">Không tìm thấy tuyến hoặc nhà ga phù hợp.</div>
          )}
        </div>
      )}
    </div>
  );
}
