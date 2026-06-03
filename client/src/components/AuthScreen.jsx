import { useState } from "react";

const defaultForm = {
  name: "",
  email: "mia@runnova.app",
  password: "DemoPass123!"
};

const AuthScreen = ({ onSubmit, busy, error }) => {
  const [mode, setMode] = useState("login");
  const [formState, setFormState] = useState(defaultForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(mode, formState);
  };

  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <p className="eyebrow">Runnova</p>
        <h1>Track fitness. Build momentum. Share the journey.</h1>
        <p className="subtle">
          Runs, rides, streaks, goals, live tracking, challenge progress, and a social training feed in one connected
          dashboard.
        </p>

        <div className="auth-badges">
          <span>JWT auth</span>
          <span>Live geolocation</span>
          <span>Leaderboards</span>
          <span>Community feed</span>
        </div>
      </div>

      <section className="auth-card">
        <div className="auth-tabs">
          <button className={mode === "login" ? "tab-active" : ""} onClick={() => setMode("login")} type="button">
            Log in
          </button>
          <button className={mode === "register" ? "tab-active" : ""} onClick={() => setMode("register")} type="button">
            Create account
          </button>
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          {mode === "register" ? (
            <label>
              Name
              <input name="name" onChange={handleChange} placeholder="Your name" value={formState.name} />
            </label>
          ) : null}

          <label>
            Email
            <input name="email" onChange={handleChange} placeholder="name@example.com" value={formState.email} />
          </label>

          <label>
            Password
            <input name="password" onChange={handleChange} type="password" value={formState.password} />
          </label>

          {error ? <p className="status-message status-error">{error}</p> : null}

          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Working..." : mode === "login" ? "Enter Runnova" : "Create Runnova account"}
          </button>
        </form>

        <div className="demo-card">
          <strong>Demo login</strong>
          <p>`mia@runnova.app` / `DemoPass123!`</p>
        </div>
      </section>
    </div>
  );
};

export default AuthScreen;

