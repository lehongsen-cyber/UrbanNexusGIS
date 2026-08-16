/** Lưu các vị trí người dùng đánh dấu cục bộ, độc lập với workspace dữ liệu GIS. */
import type { MapFavorite } from "@/types/webgis";

const FAVORITES_KEY = "hcmc-infrastructure-map:favorites:v1";

function validFavorite(value: unknown): value is MapFavorite {
  if (!value || typeof value !== "object") return false;
  const favorite = value as Partial<MapFavorite>;
  return Boolean(
    typeof favorite.id === "string" &&
      typeof favorite.name === "string" &&
      typeof favorite.kind === "string" &&
      typeof favorite.createdAt === "string",
  );
}

export function loadFavorites(): MapFavorite[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(value) ? value.filter(validFavorite) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: MapFavorite[]): void {
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}
