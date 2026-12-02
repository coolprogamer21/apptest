import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Bell, Calendar, Trash2, Check, CheckCheck, BellOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { getEventRoute } from "@/lib/routes";
import { useNotifications } from "@/hooks/useNotifications";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { cn } from "@/lib/utils";

export default function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();

  const getNotificationIcon = (type: string) => {
    return <Calendar className="h-4 w-4" />;
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "event_created":
        return "bg-primary/10 text-primary";
      case "event_updated":
        return "bg-secondary/10 text-secondary";
      case "event_cancelled":
        return "bg-destructive/10 text-destructive";
      case "event_reminder":
        return "bg-accent text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleNotificationClick = (notification: any) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    navigate(getEventRoute(notification.event_id));
  };

  const handleDelete = (id: string) => {
    deleteNotification(id);
  };

  const handleClearAll = () => {
    clearAll();
    toast.success("All notifications cleared");
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Alerts">
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold">Alerts</h1>
              {unreadCount > 0 && (
                <Badge className="rounded-full px-2.5 py-0.5 text-xs font-bold">
                  {unreadCount}
                </Badge>
              )}
            </div>
            {notifications.length > 0 && (
              <div className="flex gap-1.5">
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-8 px-2.5 text-xs gap-1.5 rounded-full">
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Read All</span>
                  </Button>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs gap-1.5 rounded-full text-destructive hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Clear</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[90vw] sm:max-w-lg rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Notifications</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearAll} className="rounded-full">Clear All</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>

          {notifications.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
              <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-5">
                <BellOff className="h-9 w-9 text-muted-foreground/40" />
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-1">All caught up</h2>
              <p className="text-sm text-muted-foreground">
                No new notifications
              </p>
            </div>
          ) : (
            /* Notification list */
            <ScrollArea className="h-[calc(100vh-200px)]">
              <div className="space-y-2">
                {notifications.map((notification, index) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "group relative rounded-xl border border-border/50 p-3.5 transition-[transform,box-shadow,border-color] duration-150 ease-out cursor-pointer animate-fade-in-up motion-reduce:animate-none tap-highlight-none",
                      "hover:shadow-md hover:border-border active:scale-[0.99] motion-reduce:active:scale-100",
                      !notification.read
                        ? "bg-primary/[0.03] border-primary/20"
                        : "bg-card"
                    )}
                    style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "p-2 rounded-xl shrink-0 transition-colors",
                        getNotificationColor(notification.type)
                      )}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-0.5">
                          <h3 className={cn(
                            "text-sm line-clamp-1",
                            !notification.read ? "font-bold" : "font-medium"
                          )}>
                            {notification.title}
                          </h3>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] text-muted-foreground/70">
                            {formatDistanceToNow(new Date(notification.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                          <div className="flex items-center gap-0.5 opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAsRead(notification.id);
                                }}
                                className="h-9 px-2.5 text-[11px] rounded-full"
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Read
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(notification.id);
                              }}
                              className="h-9 px-2.5 text-destructive hover:text-destructive rounded-full"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </PageTransition>
    </Layout>
  );
}
