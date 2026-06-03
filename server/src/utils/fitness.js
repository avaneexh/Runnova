const EARTH_RADIUS_METERS = 6371000;
const MINUTES_PER_HOUR = 60;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MET_VALUES = {
  run: 9.8,
  ride: 8.5,
  hike: 6.5,
  walk: 3.8,
  strength: 6,
  workout: 5.5,
  yoga: 2.8,
  swim: 8.3,
  mobility: 2.5
};

const toRadians = (value) => (value * Math.PI) / 180;

const formatLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const addDays = (dateKey, amount) => {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + amount);
  return formatLocalDateKey(date);
};

export const getDateKey = (dateInput) => {
  const date = new Date(dateInput);
  return Number.isNaN(date.getTime()) ? formatLocalDateKey(new Date()) : formatLocalDateKey(date);
};

export const calculateDistanceKm = (route = []) => {
  if (!Array.isArray(route) || route.length < 2) {
    return 0;
  }

  let totalMeters = 0;

  for (let index = 1; index < route.length; index += 1) {
    const previous = route[index - 1];
    const current = route[index];

    const lat1 = toRadians(previous.lat);
    const lat2 = toRadians(current.lat);
    const deltaLat = toRadians(current.lat - previous.lat);
    const deltaLng = toRadians(current.lng - previous.lng);

    const haversine =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

    const arc = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
    totalMeters += EARTH_RADIUS_METERS * arc;
  }

  return Number((totalMeters / 1000).toFixed(2));
};

export const calculateElevationGainM = (route = []) => {
  if (!Array.isArray(route) || route.length < 2) {
    return 0;
  }

  let gain = 0;

  for (let index = 1; index < route.length; index += 1) {
    const previousAltitude = route[index - 1].altitude;
    const currentAltitude = route[index].altitude;

    if (typeof previousAltitude === "number" && typeof currentAltitude === "number" && currentAltitude > previousAltitude) {
      gain += currentAltitude - previousAltitude;
    }
  }

  return Math.round(gain);
};

export const calculateAveragePace = (distanceKm = 0, durationMinutes = 0) => {
  if (!distanceKm || !durationMinutes) {
    return null;
  }

  return Number((durationMinutes / distanceKm).toFixed(2));
};

export const calculateAverageSpeedKph = (distanceKm = 0, durationMinutes = 0) => {
  if (!distanceKm || !durationMinutes) {
    return 0;
  }

  return Number((distanceKm / (durationMinutes / MINUTES_PER_HOUR)).toFixed(1));
};

export const calculateDurationMinutes = (startedAt, endedAt) => {
  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return 0;
  }

  return Number((((end - start) / 1000) / 60).toFixed(1));
};

export const estimateCaloriesBurned = ({ type, durationMinutes = 0, intensity = "moderate", bodyWeightKg = 70 }) => {
  const met = MET_VALUES[type] || 6;
  const modifier = {
    low: 0.9,
    moderate: 1,
    high: 1.15
  }[intensity] || 1;

  return Math.round(((met * bodyWeightKg * durationMinutes) / MINUTES_PER_HOUR) * modifier);
};

export const calculateStreakMetrics = (activities = []) => {
  const uniqueDays = [...new Set(activities.map((activity) => activity.dateKey).filter(Boolean))].sort();

  if (!uniqueDays.length) {
    return { currentStreak: 0, longestStreak: 0, activeDays: 0 };
  }

  let longestStreak = 1;
  let runningLongest = 1;

  for (let index = 1; index < uniqueDays.length; index += 1) {
    const previous = parseDateKey(uniqueDays[index - 1]);
    const current = parseDateKey(uniqueDays[index]);
    const difference = Math.round((current - previous) / MS_PER_DAY);

    if (difference === 1) {
      runningLongest += 1;
      longestStreak = Math.max(longestStreak, runningLongest);
    } else {
      runningLongest = 1;
    }
  }

  const todayKey = formatLocalDateKey(new Date());
  const yesterdayKey = addDays(todayKey, -1);
  const activeDaySet = new Set(uniqueDays);
  const latestDay = uniqueDays[uniqueDays.length - 1];

  let currentStreak = 0;

  if (latestDay === todayKey || latestDay === yesterdayKey) {
    let pointer = latestDay;

    while (activeDaySet.has(pointer)) {
      currentStreak += 1;
      pointer = addDays(pointer, -1);
    }
  }

  return {
    currentStreak,
    longestStreak,
    activeDays: uniqueDays.length
  };
};

export const buildTypeBreakdown = (activities = []) => {
  const bucket = new Map();

  activities.forEach((activity) => {
    const current = bucket.get(activity.type) || {
      type: activity.type,
      count: 0,
      distanceKm: 0,
      durationMinutes: 0,
      caloriesBurned: 0
    };

    current.count += 1;
    current.distanceKm += activity.distanceKm || 0;
    current.durationMinutes += activity.durationMinutes || 0;
    current.caloriesBurned += activity.caloriesBurned || 0;

    bucket.set(activity.type, current);
  });

  return [...bucket.values()]
    .map((entry) => ({
      ...entry,
      distanceKm: Number(entry.distanceKm.toFixed(1)),
      durationMinutes: Math.round(entry.durationMinutes),
      caloriesBurned: Math.round(entry.caloriesBurned)
    }))
    .sort((left, right) => right.count - left.count);
};

export const buildStatusBreakdown = (activities = []) => {
  const base = {
    planned: 0,
    ongoing: 0,
    completed: 0
  };

  activities.forEach((activity) => {
    base[activity.status || "completed"] += 1;
  });

  return base;
};

const buildDailyWindow = (activities = [], totalDays = 7) => {
  const todayKey = formatLocalDateKey(new Date());
  const dayKeys = Array.from({ length: totalDays }, (_, index) => addDays(todayKey, -index));
  const daySet = new Set(dayKeys);
  const relevantActivities = activities.filter((activity) => daySet.has(activity.dateKey));

  return {
    totalMinutes: Math.round(relevantActivities.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0)),
    totalDistanceKm: Number(relevantActivities.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0).toFixed(1)),
    totalCaloriesBurned: Math.round(relevantActivities.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0)),
    workoutCount: relevantActivities.length,
    days: dayKeys.reverse().map((dateKey) => {
      const dayActivities = relevantActivities.filter((activity) => activity.dateKey === dateKey);
      return {
        dateKey,
        minutes: Math.round(dayActivities.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0)),
        distanceKm: Number(dayActivities.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0).toFixed(1)),
        caloriesBurned: Math.round(dayActivities.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0)),
        count: dayActivities.length
      };
    })
  };
};

export const buildWeeklySummary = (activities = []) => {
  return buildDailyWindow(activities, 7);
};

export const buildMonthlySummary = (activities = []) => buildDailyWindow(activities, 30);

export const buildTrendSummary = (activities = []) => {
  const todayKey = formatLocalDateKey(new Date());
  const buckets = Array.from({ length: 4 }, (_, index) => {
    const endKey = addDays(todayKey, -(index * 7));
    const startKey = addDays(endKey, -6);

    const bucketActivities = activities.filter((activity) => activity.dateKey >= startKey && activity.dateKey <= endKey);

    return {
      label: `W${4 - index}`,
      totalMinutes: Math.round(bucketActivities.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0)),
      totalDistanceKm: Number(bucketActivities.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0).toFixed(1)),
      totalCaloriesBurned: Math.round(bucketActivities.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0)),
      workoutCount: bucketActivities.length
    };
  });

  return buckets.reverse();
};

export const buildPersonalRecords = (activities = []) => {
  const completed = activities.filter((activity) => activity.status === "completed");
  const distanceActivities = completed.filter((activity) => activity.distanceKm > 0);

  const bestDistance = [...distanceActivities].sort((left, right) => right.distanceKm - left.distanceKm)[0] || null;
  const fastestPace = [...distanceActivities]
    .filter((activity) => activity.avgPace)
    .sort((left, right) => left.avgPace - right.avgPace)[0] || null;
  const longestDuration = [...completed].sort((left, right) => (right.durationMinutes || 0) - (left.durationMinutes || 0))[0] || null;

  return {
    bestDistanceKm: bestDistance?.distanceKm || 0,
    bestDistanceTitle: bestDistance?.title || null,
    fastestPace: fastestPace?.avgPace || null,
    fastestPaceTitle: fastestPace?.title || null,
    longestDurationMinutes: Math.round(longestDuration?.durationMinutes || 0),
    longestDurationTitle: longestDuration?.title || null
  };
};

export const calculateMetricProgress = ({
  activities = [],
  metricType,
  activityType = "all",
  startDate = null,
  endDate = null
}) => {
  const relevant = activities.filter((activity) => {
    const matchesStatus = activity.status === "completed";
    const matchesType = activityType === "all" || activity.type === activityType;
    const activityTime = new Date(activity.startedAt).getTime();
    const afterStart = startDate ? activityTime >= new Date(startDate).getTime() : true;
    const beforeEnd = endDate ? activityTime <= new Date(endDate).getTime() : true;

    return matchesStatus && matchesType && afterStart && beforeEnd;
  });

  switch (metricType) {
    case "distance":
      return Number(relevant.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0).toFixed(1));
    case "duration":
      return Math.round(relevant.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0));
    case "sessions":
      return relevant.length;
    case "calories":
      return Math.round(relevant.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0));
    case "streak":
      return calculateStreakMetrics(relevant).currentStreak;
    default:
      return 0;
  }
};

export const buildLeaderboard = (users = [], activities = [], { startDate = null, endDate = null } = {}) =>
  users
    .map((user) => {
      const userActivities = activities.filter((activity) => {
        const sameUser = String(activity.user?._id || activity.user) === String(user._id || user.id);
        const activityTime = new Date(activity.startedAt).getTime();
        const afterStart = startDate ? activityTime >= new Date(startDate).getTime() : true;
        const beforeEnd = endDate ? activityTime <= new Date(endDate).getTime() : true;
        return sameUser && activity.status === "completed" && afterStart && beforeEnd;
      });

      const totalDistanceKm = Number(userActivities.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0).toFixed(1));
      const totalDurationMinutes = Math.round(userActivities.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0));
      const totalCaloriesBurned = Math.round(userActivities.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0));
      const sessions = userActivities.length;
      const points = Math.round(totalDistanceKm * 4 + totalDurationMinutes * 0.45 + sessions * 12 + totalCaloriesBurned / 40);

      return {
        userId: String(user._id || user.id),
        name: user.name,
        avatarColor: user.avatarColor,
        totalDistanceKm,
        totalDurationMinutes,
        totalCaloriesBurned,
        sessions,
        points
      };
    })
    .sort((left, right) => right.points - left.points)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

export const summarizeActivities = (activities = [], user = null) => {
  const totalDistanceKm = activities.reduce((sum, activity) => sum + (activity.distanceKm || 0), 0);
  const totalDurationMinutes = activities.reduce((sum, activity) => sum + (activity.durationMinutes || 0), 0);
  const totalElevationGainM = activities.reduce((sum, activity) => sum + (activity.elevationGainM || 0), 0);
  const totalCaloriesBurned = activities.reduce((sum, activity) => sum + (activity.caloriesBurned || 0), 0);
  const totalLikesReceived = activities.reduce((sum, activity) => sum + ((activity.likes || []).length || 0), 0);
  const streakMetrics = calculateStreakMetrics(activities);
  const weekly = buildWeeklySummary(activities);
  const monthly = buildMonthlySummary(activities);
  const trends = buildTrendSummary(activities);
  const records = buildPersonalRecords(activities);

  const weeklyGoalMinutes = user?.weeklyGoalMinutes || MINUTES_PER_HOUR * 4;
  const weeklyGoalWorkouts = user?.weeklyGoalSessions || 4;
  const weeklyGoalDistanceKm = user?.weeklyGoalDistanceKm || 25;

  return {
    totalActivities: activities.length,
    totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
    totalDurationMinutes: Math.round(totalDurationMinutes),
    totalElevationGainM: Math.round(totalElevationGainM),
    totalCaloriesBurned: Math.round(totalCaloriesBurned),
    totalLikesReceived,
    currentStreak: streakMetrics.currentStreak,
    longestStreak: streakMetrics.longestStreak,
    activeDays: streakMetrics.activeDays,
    weekly,
    monthly,
    trends,
    records,
    statusBreakdown: buildStatusBreakdown(activities),
    goalProgress: {
      minutes: {
        target: weeklyGoalMinutes,
        current: weekly.totalMinutes,
        percentage: Math.min(100, Math.round((weekly.totalMinutes / weeklyGoalMinutes) * 100))
      },
      sessions: {
        target: weeklyGoalWorkouts,
        current: weekly.workoutCount,
        percentage: Math.min(100, Math.round((weekly.workoutCount / weeklyGoalWorkouts) * 100))
      },
      distance: {
        target: weeklyGoalDistanceKm,
        current: weekly.totalDistanceKm,
        percentage: Math.min(100, Math.round((weekly.totalDistanceKm / weeklyGoalDistanceKm) * 100))
      }
    },
    typeBreakdown: buildTypeBreakdown(activities)
  };
};
