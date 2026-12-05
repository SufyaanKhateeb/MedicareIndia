import { Link } from "react-router-dom";
import { Globe2, HeartPulse } from "lucide-react";
import geography from "../shared/india-map.json";
export function DestinationMap() {
  return (
    <div
      className="hero-art destination-map"
      aria-label="Explore medical travel destinations across India"
    >
      <div className="art-grid" aria-hidden="true" />
      <div className="map-label">
        <Globe2 size={15} />
        EXPLORE CARE ACROSS INDIA
      </div>
      <svg
        className="india-map"
        viewBox={geography.viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-label="India with links to five medical travel destinations"
      >
        <title>Explore care destinations in India</title>
        <path className="india-outline" d={geography.path} fillRule="evenodd" />
        {geography.destinations.map((d) => (
          <Link
            key={d.city}
            to={"/hospitals?city=" + d.city}
            className="destination-link"
            aria-label={"Explore hospitals in " + d.city}
          >
            <circle className="destination-halo" cx={d.x} cy={d.y} r="9" />
            <circle className="destination-dot" cx={d.x} cy={d.y} r="4" />
            <text
              x={d.x + d.dx}
              y={d.y + d.dy}
              textAnchor={d.anchor as "start" | "end"}
            >
              {d.name}
            </text>
          </Link>
        ))}
      </svg>
      <div className="care-note">
        <span className="care-icon">
          <HeartPulse size={24} />
        </span>
        <div>
          <strong>A more considered journey</strong>
          <span>From the first question to the flight home.</span>
        </div>
      </div>
      <span className="schematic">Destination overview · Natural Earth</span>
    </div>
  );
}
