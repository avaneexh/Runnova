import { useState } from "react";
import { formatPercent } from "../utils/formatters";

const initialGoal = {
  title: "",
  metricType: "distance",
  activityType: "run",
  period: "weekly",
  targetValue: 20,
  unit: "km"
};

const metricUnitMap = {
  distance: "km",
  duration: "min",
  sessions: "sessions",
  calories: "kcal",
  streak: "days"
};

const GoalsPanel = ({ goals, onCreate, onToggle, isSaving }) => {
  const [formState, setFormState] = useState(initialGoal);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({
      ...current,
      [name]: value,
      unit: name === "metricType" ? metricUnitMap[value] : current.unit
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onCreate({
      ...formState,
      targetValue: Number(formState.targetValue),
      unit: metricUnitMap[formState.metricType]
    });
    setFormState(initialGoal);
  };

  return (
    <section className="card">
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">Goal setting</p>
          <h2>Keep the next target visible</h2>
        </div>
      </div>

      <form className="stack-form compact-form" onSubmit={handleSubmit}>
        <label>
          Goal title
          <input name="title" onChange={handleChange} placeholder="Weekly run distance" value={formState.title} />
        </label>

        <div className="form-grid">
          <label>
            Metric
            <select name="metricType" onChange={handleChange} value={formState.metricType}>
              <option value="distance">distance</option>
              <option value="duration">duration</option>
              <option value="sessions">sessions</option>
              <option value="calories">calories</option>
              <option value="streak">streak</option>
            </select>
          </label>

          <label>
            Activity type
            <select name="activityType" onChange={handleChange} value={formState.activityType}>
              <option value="all">all</option>
              <option value="run">run</option>
              <option value="ride">ride</option>
              <option value="walk">walk</option>
              <option value="hike">hike</option>
              <option value="strength">strength</option>
              <option value="workout">workout</option>
            </select>
          </label>
        </div>

        <div className="form-grid">
          <label>
            Period
            <select name="period" onChange={handleChange} value={formState.period}>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
            </select>
          </label>

          <label>
            Target value
            <input min="1" name="targetValue" onChange={handleChange} type="number" value={formState.targetValue} />
          </label>
        </div>

        <button className="button button-primary" disabled={isSaving} type="submit">
          {isSaving ? "Saving..." : "Add goal"}
        </button>
      </form>

      <div className="goal-list goal-list-spaced">
        {(goals || []).map((goal) => (
          <article className="goal-card" key={goal.id}>
            <div className="goal-copy">
              <div>
                <strong>{goal.title}</strong>
                <span>
                  {goal.currentValue}/{goal.targetValue} {goal.unit}
                </span>
              </div>
              <button className="button button-ghost" disabled={isSaving} onClick={() => onToggle(goal.id, !goal.active)} type="button">
                {goal.active ? "Pause" : "Resume"}
              </button>
            </div>

            <div className="goal-track">
              <div className="goal-fill" style={{ width: `${goal.percentage}%` }} />
            </div>

            <small>{formatPercent(goal.percentage)} complete</small>
          </article>
        ))}
      </div>
    </section>
  );
};

export default GoalsPanel;

