import { formatPercent, formatShortDate } from "../utils/formatters";

const ChallengesPanel = ({ challenges, onJoin, isSaving }) => (
  <section className="card">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Challenges</p>
        <h2>Friendly competition with structure</h2>
      </div>
    </div>

    <div className="challenge-list">
      {(challenges || []).map((challenge) => (
        <article className="challenge-card" key={challenge.id}>
          <span className="badge badge-warm">{challenge.badge}</span>
          <h3>{challenge.title}</h3>
          <p className="subtle">{challenge.description}</p>
          <div className="challenge-metrics">
            <span>
              {challenge.currentValue}/{challenge.targetValue} {challenge.unit}
            </span>
            <span>{challenge.participantCount} athletes</span>
          </div>
          <div className="goal-track">
            <div className="goal-fill" style={{ width: `${challenge.percentage}%` }} />
          </div>
          <div className="challenge-footer">
            <small>
              {formatShortDate(challenge.startDate)} - {formatShortDate(challenge.endDate)}
            </small>
            <button className="button button-ghost" disabled={isSaving || challenge.joined} onClick={() => onJoin(challenge.id)} type="button">
              {challenge.joined ? `Joined (${formatPercent(challenge.percentage)})` : "Join"}
            </button>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default ChallengesPanel;

