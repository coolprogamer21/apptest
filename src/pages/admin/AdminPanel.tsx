import { useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { UsersSection } from "@/components/admin/UsersSection";
import { EventsSection } from "@/components/admin/EventsSection";
import { PostsSection } from "@/components/admin/PostsSection";
import { AdminBottomNav } from "@/components/admin/AdminBottomNav";

const TABS = ["users", "events", "posts"] as const;

const TITLES: Record<string, string> = {
  users: "Users",
  events: "Events",
  posts: "Posts",
};

export default function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get("tab");
  const tab = (TABS as readonly string[]).includes(param ?? "") ? (param as string) : "users";

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 pb-28">
          <div>
            <h1 className="text-2xl font-bold">Pastor Dashboard</h1>
            <p className="text-sm text-muted-foreground">{TITLES[tab]}</p>
          </div>

          {tab === "users" && <UsersSection />}
          {tab === "events" && <EventsSection />}
          {tab === "posts" && <PostsSection />}
        </div>
      </PageTransition>
      <AdminBottomNav
        value={tab}
        onChange={(value) => setSearchParams({ tab: value }, { replace: true })}
      />
    </Layout>
  );
}
