import { useState } from "react";
import RoutePreview from "./RoutePreview";
import { useLiveTracker } from "../hooks/useLiveTracker";
import { formatDistance, formatDuration } from "../utils/formatters";

const activityOptions = ["run", "ride", "walk", "hike"];

const initialDraft = () => ({
  title: "Live session",
  type: "run",
  visibility: "public",
  caption: ""
});

const LiveTracker = ({ onSave, isSaving }) => {
  const [draft, setDraft] = useState(initialDraft);
  const [completedSession, setCompletedSession] = useState(null);
  const tracker = useLiveTracker();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const handleStart = (event) => {
    event.preventDefault();
    setCompletedSession(null);
    tracker.startTracking();
  };

  const handleStop = () => {
    const trackedSession = tracker.stopTracking();

    if (!trackedSession) {
      return;
    }

    setCompletedSession(trackedSession);
  };

  const handleSaveCompleted = async (shouldPost) => {
    if (!completedSession) {
      return;
    }

    const savedActivity = await onSave({
      ...completedSession,
      title: draft.title,
      type: draft.type,
      caption: draft.caption,
      notes: draft.caption,
      visibility: shouldPost ? draft.visibility : "private",
      status: "completed",
      intensity: completedSession.distanceKm > 8 ? "high" : completedSession.distanceKm > 3 ? "moderate" : "low",
      source: "live",
      manualEntry: false
    });

    if (!savedActivity) {
      return;
    }

    setCompletedSession(null);
    setDraft((current) => ({
      ...initialDraft(),
      type: current.type,
      visibility: current.visibility
    }));
  };

  return (
    <section className="card tracker-card" id="live-tracker">
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">Live tracker</p>
          <h2>Start moving with live route tracking</h2>
        </div>
        {tracker.isTracking ? <span className="live-pill">Recording</span> : null}
      </div>

      <form className="stack-form" onSubmit={handleStart}>
        <div className="form-grid">
          <label>
            Activity title
            <input name="title" value={draft.title} onChange={handleChange} disabled={tracker.isTracking} required />
          </label>

          <label>
            Outdoor type
            <select name="type" value={draft.type} onChange={handleChange} disabled={tracker.isTracking}>
              {activityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Caption
          <textarea
            name="caption"
            rows="3"
            value={draft.caption}
            onChange={handleChange}
            disabled={tracker.isTracking}
            placeholder="Add the story of the effort, the route, or how it felt."
          />
        </label>

        <label>
          Visibility
          <select name="visibility" value={draft.visibility} onChange={handleChange} disabled={tracker.isTracking}>
            <option value="public">public</option>
            <option value="followers">followers</option>
            <option value="private">private</option>
          </select>
        </label>

        <div className="tracker-metrics">
          <article>
            <span>Duration</span>
            <strong>{formatDuration(tracker.elapsedSeconds / 60)}</strong>
          </article>
          <article>
            <span>Distance</span>
            <strong>{formatDistance(tracker.distanceKm)}</strong>
          </article>
          <article>
            <span>Elevation</span>
            <strong>{tracker.elevationGainM} m</strong>
          </article>
          <article>
            <span>GPS points</span>
            <strong>{tracker.routePoints.length}</strong>
          </article>
        </div>

        <RoutePreview
          dark
          emptyLabel={tracker.isTracking ? "Waiting for GPS points to build your map." : "Start tracking to see the live route map."}
          height={260}
          route={completedSession?.route || tracker.routePoints}
        />

        {completedSession ? (
          <section className="tracker-review">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Activity finished</p>
                <h2>Post this activity to your feed?</h2>
              </div>
              <span className="live-pill">Ready to save</span>
            </div>

            <div className="tracker-summary">
              <div>
                <span>Duration</span>
                <strong>{formatDuration(completedSession.durationMinutes)}</strong>
              </div>
              <div>
                <span>Distance</span>
                <strong>{formatDistance(completedSession.distanceKm)}</strong>
              </div>
              <div>
                <span>Elevation</span>
                <strong>{completedSession.elevationGainM} m</strong>
              </div>
            </div>

            <p className="subtle">
              Choose whether to share this effort to the public feed or keep it private in your own activity history.
            </p>

            <div className="button-row">
              <button className="button button-primary" disabled={isSaving} onClick={() => handleSaveCompleted(true)} type="button">
                {isSaving ? "Saving..." : "Post to feed"}
              </button>
              <button className="button button-ghost" disabled={isSaving} onClick={() => handleSaveCompleted(false)} type="button">
                Save privately
              </button>
              <button className="button button-ghost" disabled={isSaving} onClick={() => setCompletedSession(null)} type="button">
                Discard
              </button>
            </div>
          </section>
        ) : null}

        {tracker.error ? <p className="status-message status-error">{tracker.error}</p> : null}

        <div className="button-row">
          {!tracker.isTracking && !completedSession ? (
            <button className="button button-primary" type="submit">
              Start activity
            </button>
          ) : null}

          {tracker.isTracking ? (
            <button className="button button-primary" disabled={isSaving} onClick={handleStop} type="button">
              End activity
            </button>
          ) : null}

          <p className="subtle">Works best on localhost with location access enabled in the browser.</p>
        </div>
      </form>
    </section>
  );
};

export default LiveTracker;
