import ActivityList from "../components/ActivityList";
import PageIntro from "../components/PageIntro";

const ActivityPostsPage = ({
  activities,
  searchTerm,
  onSearchChange,
  filter,
  statusFilter,
  onFilterChange,
  onStatusChange,
  onLike,
  onUpdate,
  onDelete,
  isSaving
}) => (
  <>
    <PageIntro
      aside={<span className="badge">{activities?.length || 0} matching posts</span>}
      description="Review your posted activities, filter by sport or status, and keep your activity history organized."
      eyebrow="Activity posts"
      title="All your activity posts"
    />

    <ActivityList
      activities={activities}
      filter={filter}
      onFilterChange={onFilterChange}
      onDelete={onDelete}
      onLike={onLike}
      onSearchChange={onSearchChange}
      onStatusChange={onStatusChange}
      onUpdate={onUpdate}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      isSaving={isSaving}
    />
  </>
);

export default ActivityPostsPage;
