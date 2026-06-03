import { useEffect, useState } from "react";
import { addMinutesToIsoString, getLocalDateKey, toDateTimeLocalValue } from "../utils/geo";

const activityOptions = [
  "run",
  "ride",
  "walk",
  "hike",
  "strength",
  "workout",
  "yoga",
  "swim",
  "mobility"
];

const initialState = () => ({
  title: "",
  type: "run",
  status: "completed",
  startedAt: toDateTimeLocalValue(),
  durationMinutes: 45,
  distanceKm: 5,
  elevationGainM: 0,
  caloriesBurned: 350,
  intensity: "moderate",
  visibility: "public",
  caption: ""
});

const buildFormState = (activity = null) => {
  if (!activity) {
    return initialState();
  }

  return {
    title: activity.title || "",
    type: activity.type || "run",
    status: activity.status || "completed",
    startedAt: toDateTimeLocalValue(activity.startedAt || new Date()),
    durationMinutes: activity.durationMinutes ?? 0,
    distanceKm: activity.distanceKm ?? 0,
    elevationGainM: activity.elevationGainM ?? 0,
    caloriesBurned: activity.caloriesBurned ?? 0,
    intensity: activity.intensity || "moderate",
    visibility: activity.visibility || "public",
    caption: activity.caption || activity.notes || ""
  };
};

const ActivityForm = ({
  onSave,
  isSaving,
  initialValues = null,
  onCancel,
  onSuccess,
  submitLabel,
  headingEyebrow = "Manual activity log",
  headingTitle = "Record workouts, rides, runs, or plans",
  headingDescription = "Log completed work or add a planned session you want to stay accountable to."
}) => {
  const [formState, setFormState] = useState(() => buildFormState(initialValues));

  useEffect(() => {
    setFormState(buildFormState(initialValues));
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const startedAtIso = new Date(formState.startedAt).toISOString();
    const savedActivity = await onSave({
      title: formState.title,
      type: formState.type,
      startedAt: startedAtIso,
      endedAt:
        formState.status === "completed" ? addMinutesToIsoString(formState.startedAt, formState.durationMinutes) : null,
      dateKey: getLocalDateKey(formState.startedAt),
      status: formState.status,
      durationMinutes: Number(formState.durationMinutes),
      distanceKm: Number(formState.distanceKm) || 0,
      elevationGainM: Number(formState.elevationGainM) || 0,
      caloriesBurned: Number(formState.caloriesBurned) || 0,
      intensity: formState.intensity,
      visibility: formState.visibility,
      caption: formState.caption,
      notes: formState.caption,
      source: initialValues?.source || "manual",
      manualEntry: initialValues?.manualEntry ?? true
    });

    if (!savedActivity) {
      return;
    }

    if (initialValues) {
      onSuccess?.(savedActivity);
      return;
    }

    setFormState(initialState());
  };

  return (
    <section className="card" id="manual-log">
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">{headingEyebrow}</p>
          <h2>{headingTitle}</h2>
        </div>
        <p className="subtle">{headingDescription}</p>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Session title
          <input name="title" value={formState.title} onChange={handleChange} placeholder="Evening progression run" required />
        </label>

        <div className="form-grid">
          <label>
            Type
            <select name="type" value={formState.type} onChange={handleChange}>
              {activityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select name="status" value={formState.status} onChange={handleChange}>
              <option value="completed">completed</option>
              <option value="planned">planned</option>
              <option value="ongoing">ongoing</option>
            </select>
          </label>

          <label>
            Start time
            <input name="startedAt" type="datetime-local" value={formState.startedAt} onChange={handleChange} required />
          </label>
        </div>

        <div className="form-grid form-grid-3">
          <label>
            Duration (min)
            <input
              min="0"
              name="durationMinutes"
              type="number"
              value={formState.durationMinutes}
              onChange={handleChange}
              required={formState.status === "completed"}
            />
          </label>

          <label>
            Distance (km)
            <input name="distanceKm" min="0" step="0.1" type="number" value={formState.distanceKm} onChange={handleChange} />
          </label>

          <label>
            Elevation (m)
            <input
              name="elevationGainM"
              min="0"
              step="1"
              type="number"
              value={formState.elevationGainM}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="form-grid form-grid-3">
          <label>
            Calories
            <input
              name="caloriesBurned"
              min="0"
              step="10"
              type="number"
              value={formState.caloriesBurned}
              onChange={handleChange}
            />
          </label>

          <label>
            Intensity
            <select name="intensity" value={formState.intensity} onChange={handleChange}>
              <option value="low">low</option>
              <option value="moderate">moderate</option>
              <option value="high">high</option>
            </select>
          </label>

          <label>
            Visibility
            <select name="visibility" value={formState.visibility} onChange={handleChange}>
              <option value="public">public</option>
              <option value="followers">followers</option>
              <option value="private">private</option>
            </select>
          </label>
        </div>

        <label>
          Caption
          <textarea
            name="caption"
            rows="4"
            value={formState.caption}
            onChange={handleChange}
            placeholder="How did it feel, what stood out, or what do you want to remember?"
          />
        </label>

        <div className="button-row">
          <button className="button button-primary" disabled={isSaving} type="submit">
            {isSaving ? "Saving..." : submitLabel || (initialValues ? "Save changes" : "Save activity")}
          </button>

          {onCancel ? (
            <button className="button button-ghost" disabled={isSaving} onClick={onCancel} type="button">
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
};

export default ActivityForm;
