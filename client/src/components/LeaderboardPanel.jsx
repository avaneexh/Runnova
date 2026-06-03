import { formatDistance, formatDuration } from "../utils/formatters";

const LeaderboardPanel = ({ entries, viewerId }) => (
  <section className="card">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Leaderboard</p>
        <h2>Monthly momentum rankings</h2>
      </div>
    </div>

    <div className="leaderboard-list">
      {(entries || []).map((entry) => (
        <article className={`leaderboard-row ${entry.userId === viewerId ? "leaderboard-row-active" : ""}`} key={entry.userId}>
          <div className="leaderboard-rank">#{entry.rank}</div>
          <div className="leaderboard-copy">
            <strong>{entry.name}</strong>
            <span>
              {formatDistance(entry.totalDistanceKm)} • {formatDuration(entry.totalDurationMinutes)}
            </span>
          </div>
          <div className="leaderboard-points">{entry.points} pts</div>
        </article>
      ))}
    </div>
  </section>
);

export default LeaderboardPanel;

