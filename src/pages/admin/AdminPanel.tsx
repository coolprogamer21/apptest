import { useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersSection } from "@/components/admin/UsersSection";
import { EventsSection } from "@/components/admin/EventsSection";
import { PostsSection } from "@/components/admin/PostsSection";

const TABS = ["users", "events", "posts"] as const;

export default function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get("tab");
  const tab = (TABS as readonly string[]).includes(param ?? "") ? (param as string) : "users";

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          <h1 className="text-2xl font-bold">Admin Panel</h1>

          <Tabs
            value={tab}
            onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}
          >
            <TabsList className="grid w-full grid-cols-3 rounded-2xl">
              <TabsTrigger value="users" className="rounded-xl">Users</TabsTrigger>
              <TabsTrigger value="events" className="rounded-xl">Events</TabsTrigger>
              <TabsTrigger value="posts" className="rounded-xl">Posts</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="mt-4">
              <UsersSection />
            </TabsContent>
            <TabsContent value="events" className="mt-4">
              <EventsSection />
            </TabsContent>
            <TabsContent value="posts" className="mt-4">
              <PostsSection />
            </TabsContent>
          </Tabs>
        </div>
      </PageTransition>
    </Layout>
  );
}
