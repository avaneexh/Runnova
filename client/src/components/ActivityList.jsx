import { useState } from "react";
import ActivityForm from "./ActivityForm";
import RoutePreview from "./RoutePreview";
import { formatDateTime, formatDistance, formatDuration, formatPace, formatSpeed } from "../utils/formatters";

const ActivityList = ({
  activities,
  searchTerm,
  onSearchChange,
  filter,
  statusFilter,
  onFilterChange,
  onStatusChange,
  onLike,
  onUpdate,
  onDelete,
  isSaving
}) => {
  const [editingId, setEditingId] = useState(null);
  const editingActivity = activities.find((activity) => activity.id === editingId) || null;

  const handleDelete = async (activity) => {
    if (!window.confirm(`Delete "${activity.title}"? This cannot be undone.`)) {
      return;
    }

    const deletedActivity = await onDelete(activity.id);

    if (deletedActivity && editingId === activity.id) {
      setEditingId(null);
    }
  };

  return (
    <>
      {editingActivity ? (
        <ActivityForm
          headingDescription="Update the activity details, caption, visibility, or status. Live route data stays attached."
          headingEyebrow="Edit activity"
          headingTitle="Change or clean up this activity post"
          initialValues={editingActivity}
          isSaving={isSaving}
          onCancel={() => setEditingId(null)}
          onSave={(payload) => onUpdate(editingActivity.id, payload)}
          onSuccess={() => setEditingId(null)}
          submitLabel="Save changes"
        />
      ) : null}

      <section className="card" id="activity-feed">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Your activity history</p>
            <h2>Plans, live sessions, and completed work</h2>
          </div>
        </div>

        <div className="feed-toolbar">
          <input
            aria-label="Search activities"
            placeholder="Search by title or caption"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <select aria-label="Filter activities" value={filter} onChange={(event) => onFilterChange(event.target.value)}>
            <option value="all">all types</option>
            <option value="run">run</option>
            <option value="ride">ride</option>
            <option value="strength">strength</option>
            <option value="workout">workout</option>
            <option value="walk">walk</option>
            <option value="hike">hike</option>
            <option value="yoga">yoga</option>
            <option value="swim">swim</option>
            <option value="mobility">mobility</option>
          </select>
          <select aria-label="Filter statuses" value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="all">all statuses</option>
            <option value="completed">completed</option>
            <option value="planned">planned</option>
            <option value="ongoing">ongoing</option>
          </select>
        </div>

        <div className="feed-list">
          {!activities.length ? (
            <div className="empty-state">
              <strong>No activities yet</strong>
              <p>Log your first run, hike, or workout to start building streaks and weekly progress.</p>
            </div>
          ) : null}

          {activities.map((activity) => {
            const caption = activity.caption || activity.notes;

            return (
              <article className="feed-card" key={activity.id}>
                <div className="feed-head">
                  <div>
                    <span className="tag">{activity.type}</span>
                    <span className="tag tag-muted">{activity.status}</span>
                    <h3>{activity.title}</h3>
                  </div>
                  <p>{formatDateTime(activity.startedAt)}</p>
                </div>

                <RoutePreview route={activity.route} />

                <div className="feed-metrics">
                  <span>{activity.durationMinutes ? formatDuration(activity.durationMinutes) : "TBD"}</span>
                  <span>{activity.distanceKm ? formatDistance(activity.distanceKm) : "Indoor session"}</span>
                  <span>{activity.elevationGainM || 0} m climb</span>
                  <span>{activity.avgPace ? formatPace(activity.avgPace) : formatSpeed(activity.avgSpeedKph)}</span>
                </div>

                <div className="feed-meta">
                  <span>{activity.intensity}</span>
                  <span>{activity.source}</span>
                  <span>{activity.visibility}</span>
                  <span>{activity.caloriesBurned || 0} kcal</span>
                </div>

                {caption ? <p className="feed-notes">{caption}</p> : null}

                <div className="feed-actions">
                  <button
                    className={`button button-ghost ${activity.likedByViewer ? "button-liked" : ""}`}
                    onClick={() => onLike(activity.id)}
                    type="button"
                  >
                    {activity.likedByViewer ? "Unlike" : "Like"} | {activity.likeCount}
                  </button>

                  <div className="feed-actions-right">
                    <button className="button button-ghost" disabled={isSaving} onClick={() => setEditingId(activity.id)} type="button">
                      Edit
                    </button>
                    <button className="button button-ghost button-danger" disabled={isSaving} onClick={() => handleDelete(activity)} type="button">
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default ActivityList;
