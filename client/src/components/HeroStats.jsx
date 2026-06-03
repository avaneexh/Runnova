import { formatDistance, formatDuration, formatNumber } from "../utils/formatters";

const statCards = (stats) => [
  {
    label: "Current streak",
    value: `${stats?.currentStreak || 0} days`,
    accent: "orange"
  },
  {
    label: "Weekly minutes",
    value: formatDuration(stats?.weekly?.totalMinutes || 0),
    accent: "green"
  },
  {
    label: "Total distance",
    value: formatDistance(stats?.totalDistanceKm || 0),
    accent: "sand"
  },
  {
    label: "Calories burned",
    value: formatNumber(stats?.totalCaloriesBurned || 0),
    accent: "dark"
  },
  {
    label: "Likes received",
    value: formatNumber(stats?.totalLikesReceived || 0),
    accent: "dark"
  }
];

const HeroStats = ({ stats }) => (
  <section className="card card-large hero-stats">
    <div className="section-heading">
      <div>
        <p className="eyebrow">Performance dashboard</p>
        <h2>Your training in one glance</h2>
      </div>
      <p className="subtle">Distance, time, streaks, recovery rhythm, and the social energy around your effort.</p>
    </div>

    <div className="stat-grid">
      {statCards(stats).map((card) => (
        <article className={`stat-card stat-${card.accent}`} key={card.label}>
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </article>
      ))}
    </div>
  </section>
);

export default HeroStats;
