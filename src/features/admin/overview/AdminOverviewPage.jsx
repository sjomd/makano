import AdminAnalyticsPage from "../analytics/AdminAnalyticsPage";

// The overview and finance pages share the same live reporting source.
// Keeping one reporting implementation prevents the dashboard from showing
// hard-coded demo metrics that disagree with the finance section.
export default function AdminOverviewPage() {
  return <AdminAnalyticsPage mode="overview" />;
}
