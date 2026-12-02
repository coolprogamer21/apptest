import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Edit, Trash2, CalendarDays } from "lucide-react";
import { format, parse } from "date-fns";
import { ROUTES, getEventEditRoute } from "@/lib/routes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useEvents } from "@/hooks/useEvents";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { parseLocalDate } from "@/lib/date";

export default function AdminEvents() {
  const navigate = useNavigate();
  const { events, loading, deleteEvent } = useEvents();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || event.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteEvent(id);
      toast.success(`"${title}" deleted`);
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Worship": return "bg-primary/10 text-primary";
      case "Study": return "bg-muted text-foreground";
      case "Youth": return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "Fellowship": return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "Outreach": return "bg-purple-500/10 text-purple-700 dark:text-purple-400";
      default: return "bg-secondary/10 text-secondary-foreground";
    }
  };

  if (loading) {
    return (
      <Layout showBottomNav={false}>
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 animate-fade-in">
            <h1 className="text-xl sm:text-2xl font-bold">Events</h1>
            <Button onClick={() => navigate(ROUTES.ADMIN_EVENT_NEW)} className="gap-2 h-10 rounded-xl font-medium">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Event</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 animate-fade-in-up" style={{ animationDelay: "80ms" }}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-10 rounded-xl"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[130px] sm:w-[160px] h-10 rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Worship">Worship</SelectItem>
                <SelectItem value="Study">Study</SelectItem>
                <SelectItem value="Youth">Youth</SelectItem>
                <SelectItem value="Fellowship">Fellowship</SelectItem>
                <SelectItem value="Outreach">Outreach</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Event count */}
          <p className="text-xs text-muted-foreground">{filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}</p>

          {/* Event list */}
          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                <CalendarDays className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">No events found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEvents.map((event, i) => (
                <div
                  key={event.id}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-border/50 bg-card hover:border-border hover:shadow-sm transition-[box-shadow,border-color] duration-150 ease-out animate-fade-in-up"
                  style={{ animationDelay: `${Math.min(i, 7) * 30}ms` }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold text-sm truncate">{event.title}</h3>
                      <Badge variant="outline" className={`${getCategoryColor(event.category)} shrink-0 text-[10px] rounded-full px-2`}>
                        {event.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {format(parseLocalDate(event.date), "MMM d, yyyy")} · {format(parse(event.time, "HH:mm:ss", new Date()), "h:mm a")} · {event.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigate(getEventEditRoute(event.id))}
                      className="h-8 w-8 rounded-lg"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl max-w-[90vw] sm:max-w-md">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Event</AlertDialogTitle>
                          <AlertDialogDescription>
                            Delete "{event.title}"? This cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(event.id, event.title)}
                            className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </PageTransition>
    </Layout>
  );
}
