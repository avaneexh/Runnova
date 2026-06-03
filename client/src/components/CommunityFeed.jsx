import RoutePreview from "./RoutePreview";
import { formatDateTime, formatDistance, formatDuration, formatPace, formatSpeed } from "../utils/formatters";

const CommunityFeed = ({ activities, onLike, isSaving }) => (
  <section className="card">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Community feed</p>
        <h2>See what your network is doing</h2>
      </div>
    </div>

    <div className="feed-list">
      {!activities?.length ? (
        <div className="empty-state">
          <strong>No community updates yet</strong>
          <p>Follow more athletes to turn this into a live stream of training inspiration.</p>
        </div>
      ) : null}

      {(activities || []).map((activity) => {
        const caption = activity.caption || activity.notes;

        return (
          <article className="feed-card" key={activity.id}>
            <div className="feed-head">
              <div className="feed-user">
                <span className="avatar-chip" style={{ backgroundColor: activity.user?.avatarColor || "#f97316" }}>
                  {activity.user?.name?.slice(0, 1) || "R"}
                </span>
                <div>
                  <span className="tag">{activity.type}</span>
                  <h3>{activity.title}</h3>
                  <p className="byline">
                    {activity.user?.name} | {activity.user?.city}
                  </p>
                </div>
              </div>
              <p>{formatDateTime(activity.startedAt)}</p>
            </div>

            <RoutePreview route={activity.route} />

            <div className="feed-metrics">
              <span>{activity.durationMinutes ? formatDuration(activity.durationMinutes) : "TBD"}</span>
              <span>{activity.distanceKm ? formatDistance(activity.distanceKm) : "Indoor session"}</span>
              <span>{activity.avgPace ? formatPace(activity.avgPace) : formatSpeed(activity.avgSpeedKph)}</span>
              <span>{activity.caloriesBurned || 0} kcal</span>
            </div>

            {caption ? <p className="feed-notes">{caption}</p> : null}

            <div className="feed-actions">
              <button
                className={`button button-ghost ${activity.likedByViewer ? "button-liked" : ""}`}
                disabled={isSaving}
                onClick={() => onLike(activity.id)}
                type="button"
              >
                {activity.likedByViewer ? "Unlike" : "Like"} | {activity.likeCount}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  </section>
);

export default CommunityFeed;
