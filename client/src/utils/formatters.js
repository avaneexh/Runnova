export const formatDuration = (minutes = 0) => {
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (!hours) {
    return `${remainingMinutes} min`;
  }

  return `${hours}h ${remainingMinutes}m`;
};

export const formatDistance = (distanceKm = 0) => `${Number(distanceKm || 0).toFixed(1)} km`;

export const formatPace = (pace = null) => {
  if (!pace || !Number.isFinite(pace)) {
    return "n/a";
  }

  const totalSeconds = Math.round(pace * 60);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")} /km`;
};

export const formatSpeed = (speedKph = 0) => `${Number(speedKph || 0).toFixed(1)} km/h`;

export const formatDateTime = (dateInput) =>
  new Date(dateInput).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

export const formatDayLabel = (dateKey) =>
  new Date(`${dateKey}T00:00:00`).toLocaleDateString([], {
    weekday: "short"
  });

export const formatNumber = (value = 0) => new Intl.NumberFormat().format(value);

export const formatPercent = (value = 0) => `${Math.round(value)}%`;

export const formatShortDate = (dateInput) =>
  new Date(dateInput).toLocaleDateString([], {
    month: "short",
    day: "numeric"
  });
