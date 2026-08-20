import { readFileSync } from "node:fs";

const sourcePath = new URL("../client/src/data/nationalHighSpeedRailSource.ts", import.meta.url);
const source = readFileSync(sourcePath, "utf8");
const stationsMarker = '"stations":[';
const begin = source.indexOf(stationsMarker);
if (begin < 0) throw new Error("Không tìm thấy mảng stations.");

const segment = source.slice(begin);
const matches = [...segment.matchAll(/"name":"([^"]+)"\s*,\s*"coordinates":\[([^\]]+)\]/g)];
const stations = matches.map((match) => ({ name: match[1], coordinates: match[2] }));

console.log(JSON.stringify({ count: stations.length, stations }, null, 2));
