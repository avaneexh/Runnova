import LiveTracker from "../components/LiveTracker";
import PageIntro from "../components/PageIntro";

const StartActivityPage = ({ onSave, isSaving, analytics }) => (
  <>
    <PageIntro
      aside={<span className="badge">{analytics?.currentStreak || 0}-day streak</span>}
      description="Use live GPS tracking for runs, rides, hikes, and walks, then publish the result directly as an activity post."
      eyebrow="Start activity"
      title="Track an activity live"
    />

    <section className="page-grid single-main">
      <div className="main-column">
        <LiveTracker isSaving={isSaving} onSave={onSave} />
      </div>

      <aside className="side-column">
        <section className="card info-card">
          <p className="eyebrow">Before you start</p>
          <h3>Set up a clean live recording</h3>
          <p className="subtle">Allow browser location access and keep the tab active while tracking for the smoothest route capture.</p>
          <ul className="plain-list">
            <li>Best for run, ride, walk, and hike sessions.</li>
            <li>Add notes before you begin if you want context saved.</li>
            <li>Choose visibility before publishing the tracked activity.</li>
          </ul>
        </section>
      </aside>
    </section>
  </>
);

export default StartActivityPage;
