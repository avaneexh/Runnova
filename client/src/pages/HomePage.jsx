import ChallengesPanel from "../components/ChallengesPanel";
import CommunityFeed from "../components/CommunityFeed";
import DiscoverUsersPanel from "../components/DiscoverUsersPanel";
import PageIntro from "../components/PageIntro";

const HomePage = ({ feed, challenges, discoverUsers, onLike, onJoinChallenge, onFollow, isSaving }) => (
  <>
    <PageIntro
      aside={<span className="badge badge-warm">{feed?.length || 0} posts live</span>}
      description="See posts from across the Runnova community, discover athletes to follow, and jump into current challenges."
      eyebrow="Home feed"
      title="All user posts in one place"
    />

    <section className="page-grid">
      <div className="main-column">
        <CommunityFeed activities={feed} isSaving={isSaving} onLike={onLike} />
      </div>

      <aside className="side-column">
        <DiscoverUsersPanel isSaving={isSaving} onFollow={onFollow} users={discoverUsers} />
        <ChallengesPanel challenges={challenges} isSaving={isSaving} onJoin={onJoinChallenge} />
      </aside>
    </section>
  </>
);

export default HomePage;

