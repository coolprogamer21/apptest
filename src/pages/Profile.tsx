import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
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
import { LogOut, Save, User, Bell, Shield } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

export default function Profile() {
  const navigate = useNavigate();
  
  // TODO: Replace with actual user data
  const [profile, setProfile] = useState({
    fullName: "John Doe",
    email: "john.doe@williamsportag.org",
    role: "member", // "pastor" or "member"
  });

  const [notifications, setNotifications] = useState({
    eventCreated: true,
    eventUpdated: true,
    eventCancelled: true,
    eventReminder: true,
    reminderTime: "1", // hours before event
  });

  const handleSaveProfile = () => {
    // TODO: Save profile to database
    toast.success("Profile updated successfully!");
  };

  const handleSaveNotifications = () => {
    // TODO: Save notification preferences to database
    toast.success("Notification preferences updated!");
  };

  const handleLogout = () => {
    // TODO: Implement actual logout
    toast.success("Logged out successfully");
    navigate(ROUTES.LOGIN);
  };

  return (
    <Layout title="Profile">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* User Info Card */}
        <Card className="animate-fade-in">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-primary" />
                <CardTitle>Profile Information</CardTitle>
              </div>
              <Badge variant={profile.role === "pastor" ? "default" : "secondary"}>
                {profile.role === "pastor" ? (
                  <div className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Pastor
                  </div>
                ) : (
                  "Member"
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="your.email@example.com"
              />
            </div>

            <Button onClick={handleSaveProfile} className="w-full sm:w-auto gap-2">
              <Save className="h-4 w-4" />
              Save Profile
            </Button>
          </CardContent>
        </Card>

        {/* Notification Settings Card */}
        <Card className="animate-fade-in">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle>Notification Preferences</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="event-created">New Events</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify me when new events are created
                  </p>
                </div>
                <Switch
                  id="event-created"
                  checked={notifications.eventCreated}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, eventCreated: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="event-updated">Event Updates</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify me when events are modified
                  </p>
                </div>
                <Switch
                  id="event-updated"
                  checked={notifications.eventUpdated}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, eventUpdated: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="event-cancelled">Event Cancellations</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify me when events are cancelled
                  </p>
                </div>
                <Switch
                  id="event-cancelled"
                  checked={notifications.eventCancelled}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, eventCancelled: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="event-reminder">Event Reminders</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive reminders before events start
                  </p>
                </div>
                <Switch
                  id="event-reminder"
                  checked={notifications.eventReminder}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, eventReminder: checked })
                  }
                />
              </div>

              {notifications.eventReminder && (
                <div className="space-y-2 pl-4 border-l-2 border-primary/20">
                  <Label htmlFor="reminder-time">Reminder Time</Label>
                  <select
                    id="reminder-time"
                    value={notifications.reminderTime}
                    onChange={(e) =>
                      setNotifications({ ...notifications, reminderTime: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="0.5">30 minutes before</option>
                    <option value="1">1 hour before</option>
                    <option value="2">2 hours before</option>
                    <option value="24">1 day before</option>
                    <option value="48">2 days before</option>
                  </select>
                </div>
              )}
            </div>

            <Button onClick={handleSaveNotifications} className="w-full sm:w-auto gap-2">
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* App Info & Logout Card */}
        <Card className="animate-fade-in">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">App Version</span>
              <span className="font-medium">1.0.0</span>
            </div>

            <Separator />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full gap-2">
                  <LogOut className="h-4 w-4" />
                  Log Out
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Log Out</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to log out? You will need to sign in again to access the app.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Log Out
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
