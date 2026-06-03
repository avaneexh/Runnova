import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";

const defaultCenter = [20.5937, 78.9629];

const RoutePreview = ({ route = [], height = 188, emptyLabel = "No mapped route", dark = false }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlayLayerRef = useRef(null);
  const validRoute = useMemo(
    () => route.filter((point) => typeof point?.lat === "number" && typeof point?.lng === "number"),
    [route]
  );
  const hasRoute = validRoute.length > 0;

  useEffect(
    () => () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        overlayLayerRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (!hasRoute) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        overlayLayerRef.current = null;
      }

      return;
    }

    if (!mapRef.current) {
      return;
    }

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        touchZoom: false
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        subdomains: ["a", "b", "c"]
      }).addTo(map);

      map.setView(defaultCenter, 5);
      mapInstanceRef.current = map;
      overlayLayerRef.current = L.layerGroup().addTo(map);
    }

    const map = mapInstanceRef.current;
    const overlay = overlayLayerRef.current;
    const latLngs = validRoute.map((point) => [point.lat, point.lng]);

    overlay.clearLayers();

    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: dark ? "#fb923c" : "#ea580c",
        weight: 5,
        opacity: 0.9
      }).addTo(overlay);
    }

    L.circleMarker(latLngs[0], {
      radius: 6,
      color: "#ffffff",
      weight: 2,
      fillColor: "#14b8a6",
      fillOpacity: 1
    }).addTo(overlay);

    if (latLngs.length > 1) {
      L.circleMarker(latLngs[latLngs.length - 1], {
        radius: 6,
        color: "#ffffff",
        weight: 2,
        fillColor: dark ? "#fb923c" : "#f97316",
        fillOpacity: 1
      }).addTo(overlay);
    }

    const bounds = L.latLngBounds(latLngs);

    if (bounds.isValid()) {
      if (latLngs.length === 1) {
        map.setView(latLngs[0], 15);
      } else {
        map.fitBounds(bounds, {
          padding: [16, 16],
          maxZoom: 15
        });
      }
    }

    window.requestAnimationFrame(() => {
      map.invalidateSize();
    });
  }, [dark, hasRoute, validRoute]);

  return (
    <div className={`route-panel${dark ? " route-panel-dark" : ""}`}>
      {hasRoute ? (
        <div className="route-preview" style={{ height }}>
          <div className="route-map-canvas" ref={mapRef} />
        </div>
      ) : (
        <div className={`route-placeholder${dark ? " route-placeholder-dark" : ""}`} style={{ minHeight: height }}>
          <span>{emptyLabel}</span>
        </div>
      )}

      {hasRoute ? (
        <p className={`route-attribution${dark ? " route-attribution-dark" : ""}`}>Map data from OpenStreetMap contributors</p>
      ) : null}
    </div>
  );
};

export default RoutePreview;
