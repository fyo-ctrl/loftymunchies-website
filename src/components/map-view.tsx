/*
 * Projection of the basemap in public/images/map-lisbon.svg (viewBox 1000×800).
 * Covers Santos / Conde d'Óbidos in the south-west to the north-east of central Lisbon.
 * If you regenerate the SVG for other bounds, change these together with it.
 */
const LAT0 = 38.695;
const LAT1 = 38.772;
const LON_CENTRE = -9.1303;
const H = 800;
const W = 1000;
const SCALE = H / (LAT1 - LAT0);
const SX = SCALE * Math.cos((((LAT0 + LAT1) / 2) * Math.PI) / 180);
const LON0 = LON_CENTRE - W / 2 / SX;

export type MapLocation = {
  uid?: string | null;
  name?: string | null;
  area?: string | null;
  map_label?: string | null;
  label_x?: number | null;
  label_y?: number | null;
  label_align?: string | null;
  leader_x2?: number | null;
  leader_y2?: number | null;
  geopoint?: { latitude: number; longitude: number } | null;
  order?: number | null;
  /** Location status from Prismic: "live" (or empty) for open locations, otherwise the launch label to show, e.g. "Launching January 2027". */
  status?: string | null;
};

/** True when a location is not open yet (its status is set to something other than "live"). */
export function isUpcoming(location: { status?: string | null }) {
  const status = (location.status || "").trim().toLowerCase();
  return Boolean(status) && status !== "live";
}

function project(lat: number, lng: number) {
  return { x: (lng - LON0) * SX, y: (LAT1 - lat) * SCALE };
}

type Side = "w" | "e" | "n" | "s";
const ARROW: Record<Side, string> = { w: "←", e: "→", n: "↑", s: "↓" };

/** Which edge of the basemap a projected point falls outside of, or null when it is on the map. */
function outsideSide(point: { x: number; y: number }): Side | null {
  if (point.x < 0) return "w";
  if (point.x > W) return "e";
  if (point.y < 0) return "n";
  if (point.y > H) return "s";
  return null;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function LisbonMap({ locations }: { locations: MapLocation[] }) {
  const pins = locations
    .map((location) => {
      const geo = location.geopoint;
      if (!geo || typeof geo.latitude !== "number") return null;
      const point = project(geo.latitude, geo.longitude);
      return { location, point };
    })
    .filter((pin): pin is { location: MapLocation; point: { x: number; y: number } } => Boolean(pin));
  // Locations outside the basemap (e.g. LACS Cascais, ~25 km west) get an edge indicator instead of a pin.
  const onMap = pins.filter(({ point }) => !outsideSide(point));
  const offMap = pins
    .map((pin) => ({ ...pin, side: outsideSide(pin.point) }))
    .filter((pin): pin is typeof pin & { side: Side } => Boolean(pin.side));

  return (
    <div className="mapbox">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="basemap" src="/images/map-lisbon.svg" alt="" />
      <svg className="leaders" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
        {onMap.map(({ location, point }) =>
          location.leader_x2 && location.leader_y2 ? (
            <line key={location.uid || location.map_label} x1={point.x} y1={point.y} x2={location.leader_x2} y2={location.leader_y2} />
          ) : null,
        )}
      </svg>
      {onMap.map(({ location, point }) => (
        <i key={`dot-${location.uid}`} className={isUpcoming(location) ? "dot soon" : "dot"} style={{ left: `${(point.x / 10).toFixed(2)}%`, top: `${(point.y / 8).toFixed(2)}%` }} />
      ))}
      {onMap.map(({ location }) =>
        location.label_x && location.label_y ? (
          <span
            key={`lab-${location.uid}`}
            className={`mlab ${location.label_align === "left" ? "l" : "r"}`}
            style={{ left: `${location.label_x}%`, top: `${location.label_y}%` }}
          >
            {location.map_label}
          </span>
        ) : null,
      )}
      {offMap.map(({ location, point, side }) => {
        const horizontal = side === "w" || side === "e";
        // Keep the indicator's true position along the edge, inset so it never touches the rounded corners.
        const along = horizontal ? clamp(point.y / 8, 12, 88) : clamp(point.x / 10, 15, 85);
        const arrow = <span className="edge-arrow" aria-hidden="true">{ARROW[side]}</span>;
        const dot = <i className={isUpcoming(location) ? "dot soon" : "dot"} aria-hidden="true" />;
        return (
          <span
            key={"edge-" + (location.uid || location.map_label)}
            className={"edge " + side}
            style={horizontal ? { top: along.toFixed(2) + "%" } : { left: along.toFixed(2) + "%" }}
          >
            {side === "w" || side === "n" ? arrow : null}
            {dot}
            {side === "e" || side === "s" ? arrow : null}
            <span className="mlab">{location.map_label || [location.name, location.area].filter(Boolean).join(" ")}</span>
          </span>
        );
      })}
    </div>
  );
}
