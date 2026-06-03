import { Link } from "react-router-dom";

const QuickActions = ({ viewer, stats, leaderboard }) => (
  <section className="card quick-actions">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Community pulse</p>
        <h2>Progress with context</h2>
      </div>
    </div>

    <div className="action-list">
      <Link className="action-link" to="/start-activity">
        Start live run or ride tracking
      </Link>
      <Link className="action-link" to="/add-activity">
        Log a completed workout manually
      </Link>
      <Link className="action-link" to="/activity-posts">
        Review your history and social feed
      </Link>
    </div>

    <div className="mini-metrics">
      <div>
        <span>Followers</span>
        <strong>
          {viewer?.followersCount || 0}/{viewer?.followingCount || 0}
        </strong>
      </div>
      <div>
        <span>Monthly leaderboard</span>
        <strong>#{leaderboard?.find((entry) => entry.userId === viewer?.id)?.rank || "-"}</strong>
      </div>
      <div>
        <span>Goal hit rate</span>
        <strong>{stats?.goalProgress?.minutes?.percentage || 0}%</strong>
      </div>
    </div>
  </section>
);

export default QuickActions;
