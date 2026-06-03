import ChallengesPanel from "../components/ChallengesPanel";
import GoalsPanel from "../components/GoalsPanel";
import HeroStats from "../components/HeroStats";
import LeaderboardPanel from "../components/LeaderboardPanel";
import PageIntro from "../components/PageIntro";
import ProfileCard from "../components/ProfileCard";
import QuickActions from "../components/QuickActions";
import WeeklyProgress from "../components/WeeklyProgress";

const DashboardPage = ({
  viewer,
  analytics,
  leaderboard,
  goals,
  challenges,
  onProfileSave,
  onGoalCreate,
  onGoalToggle,
  onJoinChallenge,
  isSaving
}) => (
  <>
    <PageIntro
      aside={<span className="badge">{viewer?.city || "Anywhere"}</span>}
      description="Your command center for streaks, records, goals, profile settings, and competitive momentum."
      eyebrow="Dashboard"
      title="Track performance and steer the plan"
    />

    <section className="hero-layout">
      <HeroStats stats={analytics} />
      <QuickActions leaderboard={leaderboard} stats={analytics} viewer={viewer} />
    </section>

    <section className="page-grid">
      <div className="main-column">
        <WeeklyProgress stats={analytics} />
        <GoalsPanel goals={goals} isSaving={isSaving} onCreate={onGoalCreate} onToggle={onGoalToggle} />
        <ChallengesPanel challenges={challenges} isSaving={isSaving} onJoin={onJoinChallenge} />
      </div>

      <aside className="side-column">
        <ProfileCard isSaving={isSaving} onSave={onProfileSave} profile={viewer} />
        <LeaderboardPanel entries={leaderboard} viewerId={viewer?.id} />
      </aside>
    </section>
  </>
);

export default DashboardPage;

