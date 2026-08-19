import { readFile } from "node:fs/promises";

const datasets = [
  ["Cảng Việt Nam", "/home/ubuntu/webdev-static-assets/vietnam-ports.geojson"],
  ["Đường sắt Bắc–Nam", "/home/ubuntu/webdev-static-assets/north-south-railway.geojson"],
];

function countBy(values) {
  return [...values.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
}

for (const [label, path] of datasets) {
  const collection = JSON.parse(await readFile(path, "utf8"));
  const geometry = new Map();
  const keys = new Map();
  const values = new Map();
  const samples = [];

  for (const feature of collection.features ?? []) {
    const properties = feature.properties ?? {};
    const geometryType = feature.geometry?.type ?? "null";
    geometry.set(geometryType, (geometry.get(geometryType) ?? 0) + 1);
    for (const [key, value] of Object.entries(properties)) {
      keys.set(key, (keys.get(key) ?? 0) + 1);
      if (value !== null && value !== undefined && String(value).trim()) {
        const byKey = values.get(key) ?? new Map();
        const compact = String(value).trim().replace(/\s+/g, " ").slice(0, 120);
        byKey.set(compact, (byKey.get(compact) ?? 0) + 1);
        values.set(key, byKey);
      }
    }
    if (samples.length < 12) samples.push({ geometryType, properties });
  }

  console.log(`\n=== ${label} ===`);
  console.log("Features:", collection.features?.length ?? 0);
  console.log("Geometry:", Object.fromEntries(countBy(geometry)));
  console.log("Property keys:", Object.fromEntries(countBy(keys)));
  for (const [key, byValue] of values) {
    console.log(`Top ${key}:`, countBy(byValue));
  }
  console.log("Samples:", JSON.stringify(samples, null, 2));
}
