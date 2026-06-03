import { startTransition, useDeferredValue, useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { io } from "socket.io-client";
import AuthScreen from "./components/AuthScreen";
import Header from "./components/Header";
import AddActivityPage from "./pages/AddActivityPage";
import ActivityPostsPage from "./pages/ActivityPostsPage";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import StartActivityPage from "./pages/StartActivityPage";
import { api, tokenStorage } from "./services/api";

const App = () => {
  const [viewer, setViewer] = useState(null);
  const [activities, setActivities] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStorage.get()));
  const [isSaving, setIsSaving] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activityFilter, setActivityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const socketRef = useRef(null);
  const deferredSearchTerm = useDeferredValue(searchTerm);

  const loadApp = async ({ showLoader = false } = {}) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      setError("");
      const [dashboardData, activityData] = await Promise.all([api.getDashboard(), api.getActivities()]);

      startTransition(() => {
        setViewer(dashboardData.viewer);
        setDashboard(dashboardData);
        setActivities(activityData);
      });
    } catch (loadError) {
      if (loadError.message.toLowerCase().includes("session")) {
        tokenStorage.clear();
        setViewer(null);
        setDashboard(null);
        setActivities([]);
      }

      setError(loadError.message || "Unable to load the dashboard.");
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false);
      return;
    }

    loadApp({ showLoader: true });
  }, []);

  useEffect(() => {
    if (!viewer?.id) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }

      return undefined;
    }

    const socket = io("/", {
      autoConnect: true
    });

    socket.emit("session:join", viewer.id);

    const handleRealtimeEvent = (payload, messageBuilder) => {
      if (payload?.actorId && payload.actorId === viewer.id) {
        return;
      }

      setStatusMessage(messageBuilder(payload));
      loadApp();
    };

    socket.on("activity:created", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} shared a new activity.`)
    );
    socket.on("activity:updated", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} updated an activity.`)
    );
    socket.on("activity:deleted", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} removed an activity.`)
    );
    socket.on("activity:liked", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} reacted to an activity.`)
    );
    socket.on("social:followed", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} updated a follow connection.`)
    );
    socket.on("challenge:joined", (payload) =>
      handleRealtimeEvent(payload, (eventPayload) => `${eventPayload.actorName} joined ${eventPayload.challengeTitle}.`)
    );

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [viewer?.id]);

  const handleAuth = async (mode, payload) => {
    try {
      setAuthBusy(true);
      setError("");
      const response = mode === "register" ? await api.register(payload) : await api.login(payload);
      tokenStorage.set(response.token);
      setViewer(response.user);
      await loadApp({ showLoader: true });
      setStatusMessage(mode === "register" ? "Your Runnova account is ready." : "Welcome back to Runnova.");
    } catch (authError) {
      setError(authError.message || "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    tokenStorage.clear();
    setViewer(null);
    setDashboard(null);
    setActivities([]);
    setStatusMessage("");
    setError("");
    setSearchTerm("");
    setActivityFilter("all");
    setStatusFilter("all");
  };

  const handleActivitySave = async (payload) => {
    try {
      setIsSaving(true);
      setStatusMessage("");
      const createdActivity = await api.createActivity(payload);
      await loadApp();
      setStatusMessage(
        payload.visibility === "private"
          ? "Activity saved privately to your history."
          : "Activity saved and shared in your Runnova flow."
      );
      return createdActivity;
    } catch (saveError) {
      setError(saveError.message || "Unable to save the activity.");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleActivityUpdate = async (activityId, payload) => {
    try {
      setIsSaving(true);
      setStatusMessage("");
      const updatedActivity = await api.updateActivity(activityId, payload);
      await loadApp();
      setStatusMessage(
        payload.visibility === "private" ? "Activity updated and kept private." : "Activity updated successfully."
      );
      return updatedActivity;
    } catch (saveError) {
      setError(saveError.message || "Unable to update the activity.");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleActivityDelete = async (activityId) => {
    try {
      setIsSaving(true);
      setStatusMessage("");
      const deletedActivity = await api.deleteActivity(activityId);
      await loadApp();
      setStatusMessage("Activity deleted.");
      return deletedActivity;
    } catch (saveError) {
      setError(saveError.message || "Unable to delete the activity.");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfileSave = async (payload) => {
    try {
      setIsSaving(true);
      setStatusMessage("");
      const updatedProfile = await api.updateProfile(payload);
      setViewer(updatedProfile);
      await loadApp();
      setStatusMessage("Profile updated. Your Runnova goals are in sync.");
    } catch (saveError) {
      setError(saveError.message || "Unable to save the profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLike = async (activityId) => {
    try {
      setIsSaving(true);
      await api.likeActivity(activityId);
      await loadApp();
    } catch (saveError) {
      setError(saveError.message || "Unable to react to the activity.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleGoalCreate = async (payload) => {
    try {
      setIsSaving(true);
      await api.createGoal(payload);
      await loadApp();
      setStatusMessage("New goal added to your dashboard.");
    } catch (saveError) {
      setError(saveError.message || "Unable to create the goal.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleGoalToggle = async (goalId, active) => {
    try {
      setIsSaving(true);
      await api.updateGoal(goalId, { active });
      await loadApp();
    } catch (saveError) {
      setError(saveError.message || "Unable to update the goal.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleJoinChallenge = async (challengeId) => {
    try {
      setIsSaving(true);
      await api.joinChallenge(challengeId);
      await loadApp();
      setStatusMessage("Challenge joined. Your progress is now live.");
    } catch (saveError) {
      setError(saveError.message || "Unable to join the challenge.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      setIsSaving(true);
      await api.followUser(userId);
      await loadApp();
    } catch (saveError) {
      setError(saveError.message || "Unable to update the follow state.");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredActivities = activities.filter((activity) => {
    const matchesType = activityFilter === "all" || activity.type === activityFilter;
    const matchesStatus = statusFilter === "all" || activity.status === statusFilter;
    const searchValue = `${activity.title} ${activity.caption || activity.notes || ""}`.toLowerCase();
    const matchesSearch = !deferredSearchTerm.trim() || searchValue.includes(deferredSearchTerm.trim().toLowerCase());

    return matchesType && matchesStatus && matchesSearch;
  });

  if (!viewer && !tokenStorage.get()) {
    return <AuthScreen busy={authBusy} error={error} onSubmit={handleAuth} />;
  }

  if (loading) {
    return (
      <div className="app-shell loading-screen">
        <div className="loading-panel">
          <p className="eyebrow">Runnova</p>
          <h1>Syncing your fitness universe...</h1>
        </div>
      </div>
    );
  }

  if (!dashboard || !viewer) {
    return <AuthScreen busy={authBusy} error={error} onSubmit={handleAuth} />;
  }

  return (
    <div className="app-shell">
      <div className="glow glow-one" />
      <div className="glow glow-two" />

      <div className="container">
        <Header analytics={dashboard.analytics} onLogout={handleLogout} viewer={viewer} />

        {error ? <p className="status-message status-error">{error}</p> : null}
        {statusMessage ? <p className="status-message status-success">{statusMessage}</p> : null}

        <Routes>
          <Route
            element={
              <HomePage
                challenges={dashboard.challenges}
                discoverUsers={dashboard.discoverUsers}
                feed={dashboard.homeFeed || dashboard.communityFeed}
                isSaving={isSaving}
                onFollow={handleFollow}
                onJoinChallenge={handleJoinChallenge}
                onLike={handleLike}
              />
            }
            path="/"
          />
          <Route
            element={
              <DashboardPage
                analytics={dashboard.analytics}
                challenges={dashboard.challenges}
                goals={dashboard.goals}
                isSaving={isSaving}
                leaderboard={dashboard.leaderboard}
                onGoalCreate={handleGoalCreate}
                onGoalToggle={handleGoalToggle}
                onJoinChallenge={handleJoinChallenge}
                onProfileSave={handleProfileSave}
                viewer={viewer}
              />
            }
            path="/dashboard"
          />
          <Route
            element={
              <ActivityPostsPage
                activities={filteredActivities}
                filter={activityFilter}
                onFilterChange={setActivityFilter}
                onDelete={handleActivityDelete}
                onLike={handleLike}
                onSearchChange={setSearchTerm}
                onStatusChange={setStatusFilter}
                onUpdate={handleActivityUpdate}
                searchTerm={searchTerm}
                statusFilter={statusFilter}
                isSaving={isSaving}
              />
            }
            path="/activity-posts"
          />
          <Route element={<AddActivityPage isSaving={isSaving} onSave={handleActivitySave} />} path="/add-activity" />
          <Route
            element={<StartActivityPage analytics={dashboard.analytics} isSaving={isSaving} onSave={handleActivitySave} />}
            path="/start-activity"
          />
          <Route element={<Navigate replace to="/" />} path="*" />
        </Routes>
      </div>
    </div>
  );
};

export default App;
