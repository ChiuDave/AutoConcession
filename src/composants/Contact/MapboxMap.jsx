import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const LONGITUDE = -73.554299;
const LATITUDE = 45.550836;

// OpenStreetMap needs no token, so the page keeps a map when Mapbox is unavailable.
const FALLBACK_MAP_URL = `https://www.openstreetmap.org/export/embed.html?${new URLSearchParams({
  bbox: [LONGITUDE - 0.01, LATITUDE - 0.006, LONGITUDE + 0.01, LATITUDE + 0.006].join(","),
  layer: "mapnik",
  marker: `${LATITUDE},${LONGITUDE}`,
})}`;

const MapboxMap = () => {
  const mapContainerRef = useRef(null);
  const [useFallback, setUseFallback] = useState(!MAPBOX_TOKEN);

  useEffect(() => {
    if (useFallback) return;

    let map;
    try {
      mapboxgl.accessToken = MAPBOX_TOKEN;
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v11",
        center: [LONGITUDE, LATITUDE],
        zoom: 14,
      });
    } catch (error) {
      console.error("Mapbox failed to start:", error.message);
      setUseFallback(true);
      return;
    }

    // Invalid, expired or URL-restricted token
    map.on("error", ({ error }) => {
      if (error?.status === 401 || error?.status === 403) setUseFallback(true);
    });

    // Fix Mapbox popups and controls inside Tailwind
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add Marker
    new mapboxgl.Marker({ color: "red" }).setLngLat([LONGITUDE, LATITUDE]).addTo(map);

    return () => map.remove();
  }, [useFallback]);

  return (
    <div className="relative w-full h-96 rounded-lg shadow-md">
      {useFallback ? (
        <iframe
          title="Emplacement de AutoConcession"
          src={FALLBACK_MAP_URL}
          className="w-full h-full rounded-lg"
          loading="lazy"
        />
      ) : (
        <div ref={mapContainerRef} className="w-full h-full rounded-lg" />
      )}
    </div>
  );
};

export default MapboxMap;
