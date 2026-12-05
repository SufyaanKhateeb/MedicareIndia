# India destination map

The homepage outline uses the India `ADM0_A3=IND` feature from Natural Earth
v5.1.1, 1:50m Admin 0 countries, rather than a hand-drawn silhouette.

- [Source dataset](https://github.com/nvkelso/natural-earth-vector/blob/9380cca83db5f9aef52d5e762765100745f84b27/geojson/ne_50m_admin_0_countries.geojson)
- [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

The extracted MultiPolygon is retained in `medicare/public/maps/india.geojson`.
`node medicare/scripts/build-india-map.mjs` regenerates the projected SVG path and
city-marker positions in `medicare/shared/india-map.json`. The same Mercator
projection places both the geographic outline and approximate city-centre pins;
these are destination links, not hospital locations or directions.

The SVG preserves all 14 polygons, including the island groups, and scales as a
single image with its labels. The descriptive card follows it in normal document
flow so it cannot cover the coast or southern tip. This is an overview using
Natural Earth's boundary conventions, not a navigation or legal-boundary map.
