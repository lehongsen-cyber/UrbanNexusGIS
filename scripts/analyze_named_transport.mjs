import { readFile } from "node:fs/promises";

const ports = JSON.parse(await readFile("/home/ubuntu/webdev-static-assets/vietnam-ports.geojson", "utf8"));
const railway = JSON.parse(await readFile("/home/ubuntu/webdev-static-assets/north-south-railway.geojson", "utf8"));

const normalize = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
const keyOf = (value) => normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const genericPort = (name) => keyOf(name) === "cang viet nam";

function portCategory(name) {
  const text = keyOf(name);
  if (/cang hang khong|san bay|airport|air cargo|hang khong/.test(text)) return "Hàng không";
  if (/\bicd\b|cang can|inland container|dry port/.test(text)) return "Cảng cạn";
  if (/song|song |ben |pha|do |waterbus|ferry|river|kenh|rach|buou|boat/.test(text)) return "Cảng sông";
  return "Cảng biển";
}

function groupNamedFeatures(features, isCandidate) {
  const groups = new Map();
  for (const feature of features) {
    const name = normalize(feature.properties?.name);
    if (!isCandidate(feature, name)) continue;
    const key = keyOf(name);
    const group = groups.get(key) ?? { name, count: 0, geometry: new Map(), description: new Set() };
    group.count += 1;
    const geometryType = feature.geometry?.type ?? "null";
    group.geometry.set(geometryType, (group.geometry.get(geometryType) ?? 0) + 1);
    const description = normalize(feature.properties?.description);
    if (description) group.description.add(description);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

const portsByName = groupNamedFeatures(ports.features ?? [], (_feature, name) => name && !genericPort(name));
const railPointNames = groupNamedFeatures(
  railway.features ?? [],
  (feature, name) => feature.geometry?.type === "Point" && Boolean(name),
);

const portsByCategory = Object.groupBy(portsByName, (item) => portCategory(item.name));
const report = {
  ports: {
    totalFeatures: ports.features?.length ?? 0,
    excludedGenericFeatures: (ports.features ?? []).filter((item) => genericPort(item.properties?.name)).length,
    uniqueNamedPorts: portsByName.length,
    categories: Object.fromEntries(
      Object.entries(portsByCategory).map(([category, items]) => [category, items?.length ?? 0]),
    ),
    examplesByCategory: Object.fromEntries(
      Object.entries(portsByCategory).map(([category, items]) => [category, (items ?? []).slice(0, 20)]),
    ),
  },
  railway: {
    totalFeatures: railway.features?.length ?? 0,
    pointFeatures: (railway.features ?? []).filter((item) => item.geometry?.type === "Point").length,
    uniqueNamedPoints: railPointNames.length,
    namedPoints: railPointNames,
  },
};

console.log(JSON.stringify(report, null, 2));
