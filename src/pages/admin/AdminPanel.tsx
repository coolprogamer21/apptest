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
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 pb-28">
          <div className="rounded-xl bg-secondary border border-border/60 p-5 shadow-lg shadow-background/30">
            <p className="text-[11px] font-bold uppercase text-primary mb-1">Williamsport Assembly</p>
            <h1 className="text-2xl font-bold text-secondary-foreground">Pastor Dashboard</h1>
            <p className="text-sm text-secondary-foreground/60 mt-1">{TITLES[tab]}</p>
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
