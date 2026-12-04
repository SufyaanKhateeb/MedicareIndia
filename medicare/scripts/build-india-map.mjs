// Natural Earth v5.1.1, 1:50m Admin 0, ADM0_A3=IND; public domain.
// Source commit 9380cca83db5f9aef52d5e762765100745f84b27.
import { readFileSync, writeFileSync } from "node:fs";
import { URL } from "node:url";
import console from "node:console";
const geometry = JSON.parse(
  readFileSync(
    new URL("../public/maps/india.geojson", import.meta.url),
    "utf8",
  ),
);
const mercator = ([lon, lat]) => [
  (lon * Math.PI) / 180,
  Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)),
];
const polygons = geometry.coordinates.map((p) => p.map((r) => r.map(mercator)));
const points = polygons.flat(2);
const minX = Math.min(...points.map((p) => p[0])),
  maxX = Math.max(...points.map((p) => p[0]));
const minY = Math.min(...points.map((p) => p[1])),
  maxY = Math.max(...points.map((p) => p[1]));
const scale = Math.min(390 / (maxX - minX), 380 / (maxY - minY));
const offsetX = (500 - (maxX - minX) * scale) / 2,
  offsetY = (430 - (maxY - minY) * scale) / 2;
const point = ([x, y]) => [
  +(offsetX + (x - minX) * scale).toFixed(2),
  +(offsetY + (maxY - y) * scale).toFixed(2),
];
const path = polygons
  .flatMap((p) =>
    p.map(
      (r) =>
        r.map((p, i) => (i ? "L" : "M") + point(p).join(",")).join("") + "Z",
    ),
  )
  .join("");
const destinations = [
  {
    city: "Delhi",
    name: "Delhi NCR",
    lon: 77.209,
    lat: 28.614,
    dx: 16,
    dy: -12,
    anchor: "start",
  },
  {
    city: "Mumbai",
    name: "Mumbai",
    lon: 72.878,
    lat: 19.076,
    dx: -15,
    dy: -8,
    anchor: "end",
  },
  {
    city: "Hyderabad",
    name: "Hyderabad",
    lon: 78.486,
    lat: 17.385,
    dx: 16,
    dy: -10,
    anchor: "start",
  },
  {
    city: "Bengaluru",
    name: "Bengaluru",
    lon: 77.594,
    lat: 12.972,
    dx: -16,
    dy: 14,
    anchor: "end",
  },
  {
    city: "Chennai",
    name: "Chennai",
    lon: 80.271,
    lat: 13.083,
    dx: 17,
    dy: 18,
    anchor: "start",
  },
].map(({ lon, lat, ...d }) => ({
  ...d,
  x: point(mercator([lon, lat]))[0],
  y: point(mercator([lon, lat]))[1],
}));
writeFileSync(
  new URL("../shared/india-map.json", import.meta.url),
  JSON.stringify(
    {
      viewBox: "0 0 500 430",
      path,
      destinations,
      source: "Natural Earth v5.1.1 · public domain",
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Generated India outline: ${polygons.length} polygons, ${points.length} vertices.`,
);
