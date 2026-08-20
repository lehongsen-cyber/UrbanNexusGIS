/** Danh sách truy cập nhanh, lưu cục bộ và đồng bộ triết lý thao tác GIS một chạm. */
import { Bookmark, MapPin, Route, Star, X } from "lucide-react";
import type { MapFavorite } from "@/types/webgis";

interface FavoritesPanelProps {
  favorites: MapFavorite[];
  onFit: (favorite: MapFavorite) => void;
  onRemove: (id: string) => void;
  onSaveCurrentLocation: () => void;
}

export default function FavoritesPanel({
  favorites,
  onFit,
  onRemove,
  onSaveCurrentLocation,
}: FavoritesPanelProps) {
  return (
    <section className="sidebar-block favorites-block">
      <div className="sidebar-block-title">
        <span><Bookmark size={13} /> Yêu thích</span>
        <small>{favorites.length} vị trí đã lưu</small>
      </div>
      <FavoritesContent
        favorites={favorites}
        onFit={onFit}
        onRemove={onRemove}
        onSaveCurrentLocation={onSaveCurrentLocation}
      />
    </section>
  );
}

/** Nội dung dùng lại để LayerSidebar đặt vào khối có thể thu gọn. */
export function FavoritesContent({
  favorites,
  onFit,
  onRemove,
  onSaveCurrentLocation,
}: FavoritesPanelProps) {
  return (
    <>
      <button type="button" className="save-location-button" onClick={onSaveCurrentLocation}>
        <Star size={13} /> Lưu vị trí con trỏ
      </button>
      {favorites.length ? (
        <div className="favorite-list">
          {favorites.slice(0, 6).map((favorite) => {
            const Icon = favorite.kind === "route" ? Route : MapPin;
            return (
              <div className="favorite-row" key={favorite.id}>
                <button type="button" className="favorite-main" onClick={() => onFit(favorite)}>
                  <span className={`favorite-icon is-${favorite.kind}`}><Icon size={14} /></span>
                  <span><strong>{favorite.name}</strong><small>{favorite.secondary}</small></span>
                </button>
                <button type="button" className="favorite-remove" onClick={() => onRemove(favorite.id)} aria-label={`Bỏ ${favorite.name} khỏi yêu thích`}>
                  <X size={13} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="favorites-empty">Đánh dấu ga, tuyến hoặc vị trí đang khảo sát để truy cập lại nhanh.</p>
      )}
    </>
  );
}
