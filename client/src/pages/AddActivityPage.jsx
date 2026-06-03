import ActivityForm from "../components/ActivityForm";
import PageIntro from "../components/PageIntro";

const AddActivityPage = ({ onSave, isSaving }) => (
  <>
    <PageIntro
      aside={<span className="badge badge-warm">Manual log</span>}
      description="Add completed sessions, planned workouts, and private or public activity posts from one dedicated page."
      eyebrow="Add activity"
      title="Create a new activity post"
    />

    <section className="page-grid single-main">
      <div className="main-column">
        <ActivityForm isSaving={isSaving} onSave={onSave} />
      </div>

      <aside className="side-column">
        <section className="card info-card">
          <p className="eyebrow">Posting tips</p>
          <h3>Make the activity useful later</h3>
          <p className="subtle">Include distance, time, and a short note so the post is more meaningful in your history and feed.</p>
          <ul className="plain-list">
            <li>Use `planned` status for upcoming workouts.</li>
            <li>Use `followers` visibility for a smaller audience.</li>
            <li>Strength and mobility sessions work well here.</li>
          </ul>
        </section>
      </aside>
    </section>
  </>
);

export default AddActivityPage;

