const toId = (value) => (value ? value.toString() : null);

export const serializeUser = (user, viewer = null) => {
  if (!user) {
    return null;
  }

  const userId = toId(user._id || user.id);
  const followerIds = (user.followers || []).map(toId).filter(Boolean);
  const followingIds = (user.following || []).map(toId).filter(Boolean);
  const viewerId = toId(viewer?._id || viewer?.id || viewer);
  const viewerFollowingIds = new Set((viewer?.following || []).map(toId).filter(Boolean));

  return {
    id: userId,
    name: user.name,
    email: user.email,
    city: user.city,
    bio: user.bio,
    focus: user.focus,
    avatarColor: user.avatarColor,
    preferredActivities: user.preferredActivities || [],
    weeklyGoalMinutes: user.weeklyGoalMinutes || 240,
    weeklyGoalDistanceKm: user.weeklyGoalDistanceKm || 25,
    weeklyGoalSessions: user.weeklyGoalSessions || 4,
    achievements: user.achievements || [],
    followersCount: followerIds.length,
    followingCount: followingIds.length,
    followerIds,
    followingIds,
    isSelf: viewerId ? viewerId === userId : false,
    isFollowing: viewerId ? viewerFollowingIds.has(userId) : false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

export const serializeActivity = (activity, viewer = null) => {
  if (!activity) {
    return null;
  }

  const viewerId = toId(viewer?._id || viewer?.id || viewer);
  const likeIds = (activity.likes || []).map((entry) => toId(entry?._id || entry)).filter(Boolean);
  const populatedUser = activity.user && typeof activity.user === "object" && ("name" in activity.user || "_id" in activity.user);

  return {
    id: toId(activity._id || activity.id),
    title: activity.title,
    caption: activity.caption || activity.notes || "",
    type: activity.type,
    status: activity.status,
    startedAt: activity.startedAt,
    endedAt: activity.endedAt,
    dateKey: activity.dateKey,
    durationMinutes: activity.durationMinutes || 0,
    distanceKm: activity.distanceKm || 0,
    elevationGainM: activity.elevationGainM || 0,
    caloriesBurned: activity.caloriesBurned || 0,
    avgPace: activity.avgPace,
    avgSpeedKph: activity.avgSpeedKph || 0,
    route: activity.route || [],
    notes: activity.notes || activity.caption || "",
    source: activity.source,
    visibility: activity.visibility,
    intensity: activity.intensity,
    manualEntry: Boolean(activity.manualEntry),
    likeCount: likeIds.length,
    likedByViewer: viewerId ? likeIds.includes(viewerId) : false,
    user: populatedUser ? serializeUser(activity.user, viewer) : { id: toId(activity.user) },
    createdAt: activity.createdAt,
    updatedAt: activity.updatedAt
  };
};

export const serializeGoal = (goal, currentValue = 0) => {
  const targetValue = goal.targetValue || 0;
  const safeCurrentValue = Number(currentValue || 0);
  const percentage = targetValue > 0 ? Math.min(100, Math.round((safeCurrentValue / targetValue) * 100)) : 0;

  return {
    id: toId(goal._id || goal.id),
    title: goal.title,
    metricType: goal.metricType,
    activityType: goal.activityType,
    period: goal.period,
    targetValue,
    unit: goal.unit,
    currentValue: safeCurrentValue,
    percentage,
    active: goal.active,
    createdAt: goal.createdAt,
    updatedAt: goal.updatedAt
  };
};
