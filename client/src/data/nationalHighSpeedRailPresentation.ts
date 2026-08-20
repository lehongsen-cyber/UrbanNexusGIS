/**
 * Lớp trình bày dữ liệu ĐSTĐC: dữ liệu KMZ gốc ghi trùng nhãn Thanh Hóa cho
 * bản ghi có mã ga-vinh; giữ nguyên tọa độ và hiệu chỉnh nhãn để mỗi ga có layer riêng.
 */
import { NATIONAL_HIGH_SPEED_RAIL_SOURCE as RAW_HIGH_SPEED_RAIL_SOURCE } from "@/data/nationalHighSpeedRailSource";

export const NATIONAL_HIGH_SPEED_RAIL_SOURCE = {
  ...RAW_HIGH_SPEED_RAIL_SOURCE,
  stations: RAW_HIGH_SPEED_RAIL_SOURCE.stations.map((station) => {
    const [longitude, latitude] = station.coordinates;
    const isVinh = station.name === "Ga Thanh Hóa" && Math.abs(longitude - 105.6191486) < 0.00001 && Math.abs(latitude - 18.6935336) < 0.00001;
    return isVinh ? { ...station, name: "Ga Vinh" } : station;
  }),
};
