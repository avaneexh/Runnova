import { useEffect, useRef, useState } from "react";
import { calculateDistanceBetweenPoints, getLocalDateKey } from "../utils/geo";

export const useLiveTracker = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elevationGainM, setElevationGainM] = useState(0);
  const [routePoints, setRoutePoints] = useState([]);
  const [error, setError] = useState("");

  const watchIdRef = useRef(null);
  const timerIdRef = useRef(null);
  const startedAtRef = useRef(null);
  const lastPointRef = useRef(null);
  const distanceMetersRef = useRef(0);
  const elevationGainRef = useRef(0);
  const routeRef = useRef([]);

  const stopWatchers = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
  };

  const reset = () => {
    stopWatchers();
    setIsTracking(false);
    setElapsedSeconds(0);
    setDistanceKm(0);
    setElevationGainM(0);
    setRoutePoints([]);
    setError("");
    startedAtRef.current = null;
    lastPointRef.current = null;
    distanceMetersRef.current = 0;
    elevationGainRef.current = 0;
    routeRef.current = [];
  };

  const startTracking = () => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported in this browser.");
      return false;
    }

    reset();
    startedAtRef.current = new Date().toISOString();
    setIsTracking(true);

    timerIdRef.current = window.setInterval(() => {
      const startedAt = startedAtRef.current;

      if (!startedAt) {
        return;
      }

      const nextElapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      setElapsedSeconds(nextElapsed);
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const point = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          altitude: typeof position.coords.altitude === "number" ? position.coords.altitude : null,
          accuracy: typeof position.coords.accuracy === "number" ? position.coords.accuracy : null,
          timestamp: new Date(position.timestamp).toISOString()
        };

        if (lastPointRef.current) {
          const segmentMeters = calculateDistanceBetweenPoints(lastPointRef.current, point);
          distanceMetersRef.current += segmentMeters;

          const previousAltitude = lastPointRef.current.altitude;
          const currentAltitude = point.altitude;

          if (typeof previousAltitude === "number" && typeof currentAltitude === "number" && currentAltitude > previousAltitude) {
            elevationGainRef.current += currentAltitude - previousAltitude;
          }
        }

        lastPointRef.current = point;
        routeRef.current = [...routeRef.current, point];
        setRoutePoints(routeRef.current);
        setDistanceKm(Number((distanceMetersRef.current / 1000).toFixed(2)));
        setElevationGainM(Math.round(elevationGainRef.current));
        setError("");
      },
      (positionError) => {
        setError(positionError.message || "Unable to read your location.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000
      }
    );

    return true;
  };

  const stopTracking = () => {
    if (!startedAtRef.current) {
      return null;
    }

    stopWatchers();

    const endedAt = new Date().toISOString();
    const durationMinutes = Number((elapsedSeconds / 60).toFixed(1));

    const payload = {
      startedAt: startedAtRef.current,
      endedAt,
      dateKey: getLocalDateKey(startedAtRef.current),
      durationMinutes: durationMinutes > 0 ? durationMinutes : 0.1,
      distanceKm: Number((distanceMetersRef.current / 1000).toFixed(2)),
      elevationGainM: Math.round(elevationGainRef.current),
      route: routeRef.current,
      source: "live",
      manualEntry: false
    };

    reset();
    return payload;
  };

  useEffect(
    () => () => {
      stopWatchers();
    },
    []
  );

  return {
    isTracking,
    elapsedSeconds,
    distanceKm,
    elevationGainM,
    routePoints,
    error,
    startTracking,
    stopTracking,
    reset
  };
};
