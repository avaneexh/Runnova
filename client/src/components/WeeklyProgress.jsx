import { formatDayLabel, formatDistance, formatDuration, formatPace } from "../utils/formatters";

const GoalBar = ({ label, current, target, percentage }) => (
  <div className="goal-block">
    <div className="goal-copy">
      <span>{label}</span>
      <strong>
        {current}/{target}
      </strong>
    </div>
    <div className="goal-track">
      <div className="goal-fill" style={{ width: `${percentage}%` }} />
    </div>
  </div>
);

const WeeklyProgress = ({ stats }) => (
  <section className="card">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Analytics and records</p>
        <h2>Consistency, trends, and best efforts</h2>
      </div>
    </div>

    <div className="goal-list">
      <GoalBar
        label="Minutes goal"
        current={stats?.goalProgress?.minutes?.current || 0}
        target={stats?.goalProgress?.minutes?.target || 0}
        percentage={stats?.goalProgress?.minutes?.percentage || 0}
      />
      <GoalBar
        label="Distance goal"
        current={stats?.goalProgress?.distance?.current || 0}
        target={stats?.goalProgress?.distance?.target || 0}
        percentage={stats?.goalProgress?.distance?.percentage || 0}
      />
    </div>

    <div className="day-strip">
      {(stats?.weekly?.days || []).map((day) => (
        <article className="day-card" key={day.dateKey}>
          <span>{formatDayLabel(day.dateKey)}</span>
          <strong>{day.count}</strong>
          <small>{day.minutes} min</small>
        </article>
      ))}
    </div>

    <div className="breakdown-list">
      {(stats?.typeBreakdown || []).slice(0, 4).map((entry) => (
        <div className="breakdown-row" key={entry.type}>
          <div>
            <strong>{entry.type}</strong>
            <span>
              {entry.count} sessions | {formatDuration(entry.durationMinutes)}
            </span>
          </div>
          <p>{entry.distanceKm ? formatDistance(entry.distanceKm) : `${entry.caloriesBurned} kcal`}</p>
        </div>
      ))}
    </div>

    <div className="records-grid">
      <article className="record-card">
        <span>Best distance</span>
        <strong>{formatDistance(stats?.records?.bestDistanceKm || 0)}</strong>
      </article>
      <article className="record-card">
        <span>Fastest pace</span>
        <strong>{formatPace(stats?.records?.fastestPace)}</strong>
      </article>
      <article className="record-card">
        <span>Longest session</span>
        <strong>{formatDuration(stats?.records?.longestDurationMinutes || 0)}</strong>
      </article>
    </div>
  </section>
);

export default WeeklyProgress;
