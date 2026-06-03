const DiscoverUsersPanel = ({ users, onFollow, isSaving }) => (
  <section className="card">
    <div className="section-heading compact">
      <div>
        <p className="eyebrow">Discover athletes</p>
        <h2>Grow your training circle</h2>
      </div>
    </div>

    <div className="discover-list">
      {(users || []).map((user) => (
        <article className="discover-card" key={user.id}>
          <div className="feed-user">
            <span className="avatar-chip" style={{ backgroundColor: user.avatarColor || "#f97316" }}>
              {user.name?.slice(0, 1) || "R"}
            </span>
            <div>
              <strong>{user.name}</strong>
              <p className="byline">
                {user.city} • {user.followersCount} followers
              </p>
            </div>
          </div>

          <p className="subtle">{user.focus}</p>

          <button className="button button-ghost" disabled={isSaving} onClick={() => onFollow(user.id)} type="button">
            {user.isFollowing ? "Following" : "Follow"}
          </button>
        </article>
      ))}
    </div>
  </section>
);

export default DiscoverUsersPanel;
