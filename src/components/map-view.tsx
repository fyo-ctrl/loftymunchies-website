/*
 * Projection of the basemap in public/images/map-lisbon.svg (viewBox 1000×800).
 * Covers Santos / Conde d'Óbidos in the south-west to Parque das Nações in the north-east.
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

export function LisbonMap({ locations }: { locations: MapLocation[] }) {
  const pins = locations
    .map((location) => {
      const geo = location.geopoint;
      if (!geo || typeof geo.latitude !== "number") return null;
      const point = project(geo.latitude, geo.longitude);
      return { location, point };
    })
    .filter((pin): pin is { location: MapLocation; point: { x: number; y: number } } => Boolean(pin));

  return (
    <div className="mapbox">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="basemap" src="/images/map-lisbon.svg" alt="" />
      <svg className="leaders" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
        {pins.map(({ location, point }) =>
          location.leader_x2 && location.leader_y2 ? (
            <line key={location.uid || location.map_label} x1={point.x} y1={point.y} x2={location.leader_x2} y2={location.leader_y2} />
          ) : null,
        )}
      </svg>
      {pins.map(({ location, point }) => (
        <i key={`dot-${location.uid}`} className={isUpcoming(location) ? "dot soon" : "dot"} style={{ left: `${(point.x / 10).toFixed(2)}%`, top: `${(point.y / 8).toFixed(2)}%` }} />
      ))}
      {pins.map(({ location }) =>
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
    </div>
  );
}
