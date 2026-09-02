import { useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UsersSection } from "@/components/admin/UsersSection";
import { EventsSection } from "@/components/admin/EventsSection";
import { PostsSection } from "@/components/admin/PostsSection";
import { Users, CalendarDays, Megaphone } from "lucide-react";

const TABS = ["users", "events", "posts"] as const;

export default function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get("tab");
  const tab = (TABS as readonly string[]).includes(param ?? "") ? (param as string) : "users";

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          <h1 className="text-2xl font-bold">Pastor Dashboard</h1>

          {/* Mobile: collapsible sections */}
          <Accordion
            type="single"
            collapsible
            value={tab}
            onValueChange={(value) => value && setSearchParams({ tab: value }, { replace: true })}
            className="sm:hidden space-y-2"
          >
            <AccordionItem value="users" className="border border-border/50 rounded-2xl px-4">
              <AccordionTrigger className="py-3 hover:no-underline">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  Users
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <UsersSection />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="events" className="border border-border/50 rounded-2xl px-4">
              <AccordionTrigger className="py-3 hover:no-underline">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  Events
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <EventsSection />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="posts" className="border border-border/50 rounded-2xl px-4">
              <AccordionTrigger className="py-3 hover:no-underline">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Megaphone className="h-4 w-4 text-muted-foreground" />
                  Posts
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <PostsSection />
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Larger screens: tabs */}
          <Tabs
            value={tab}
            onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}
            className="hidden sm:block"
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
