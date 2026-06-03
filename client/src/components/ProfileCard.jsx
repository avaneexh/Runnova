import { useEffect, useState } from "react";

const formatPreferredActivities = (value) =>
  value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const ProfileCard = ({ profile, onSave, isSaving }) => {
  const [formState, setFormState] = useState({
    name: "",
    city: "",
    bio: "",
    focus: "",
    weeklyGoalMinutes: 240,
    weeklyGoalDistanceKm: 25,
    weeklyGoalSessions: 4,
    preferredActivities: "run, ride"
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    setFormState({
      name: profile.name || "",
      city: profile.city || "",
      bio: profile.bio || "",
      focus: profile.focus || "",
      weeklyGoalMinutes: profile.weeklyGoalMinutes || 240,
      weeklyGoalDistanceKm: profile.weeklyGoalDistanceKm || 25,
      weeklyGoalSessions: profile.weeklyGoalSessions || 4,
      preferredActivities: (profile.preferredActivities || []).join(", ")
    });
  }, [profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSave({
      ...formState,
      weeklyGoalMinutes: Number(formState.weeklyGoalMinutes),
      weeklyGoalDistanceKm: Number(formState.weeklyGoalDistanceKm),
      weeklyGoalSessions: Number(formState.weeklyGoalSessions),
      preferredActivities: formatPreferredActivities(formState.preferredActivities)
    });
  };

  return (
    <section className="card" id="profile-card">
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">Athlete profile</p>
          <h2>Shape your training identity</h2>
        </div>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input name="name" value={formState.name} onChange={handleChange} placeholder="Your name" />
        </label>

        <label>
          City
          <input name="city" value={formState.city} onChange={handleChange} placeholder="Bengaluru" />
        </label>

        <label>
          Focus
          <input name="focus" value={formState.focus} onChange={handleChange} placeholder="Endurance + strength" />
        </label>

        <label>
          Weekly goal minutes
          <input
            min="30"
            name="weeklyGoalMinutes"
            type="number"
            value={formState.weeklyGoalMinutes}
            onChange={handleChange}
          />
        </label>

        <label>
          Weekly goal distance (km)
          <input
            min="1"
            name="weeklyGoalDistanceKm"
            type="number"
            value={formState.weeklyGoalDistanceKm}
            onChange={handleChange}
          />
        </label>

        <label>
          Weekly goal sessions
          <input min="1" name="weeklyGoalSessions" type="number" value={formState.weeklyGoalSessions} onChange={handleChange} />
        </label>

        <label>
          Preferred activities
          <input
            name="preferredActivities"
            value={formState.preferredActivities}
            onChange={handleChange}
            placeholder="run, hike, strength"
          />
        </label>

        <label>
          Bio
          <textarea name="bio" rows="4" value={formState.bio} onChange={handleChange} placeholder="What keeps you moving?" />
        </label>

        <button className="button button-primary" disabled={isSaving} type="submit">
          {isSaving ? "Saving..." : "Save profile"}
        </button>
      </form>

      {(profile?.achievements || []).length ? (
        <div className="achievement-list">
          {(profile.achievements || []).map((achievement) => (
            <span className="badge badge-warm" key={achievement}>
              {achievement}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
};

export default ProfileCard;
