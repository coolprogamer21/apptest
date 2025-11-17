import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { LogOut, Bell, BellOff, Save, User, Shield } from "lucide-react";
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
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

export default function Profile() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading, updateProfile } = useProfile();
  const { preferences, loading: prefsLoading, updatePreferences } = useNotificationPreferences();
  const { permission, isSubscribed, subscribe, unsubscribe, loading: pushLoading } = usePushNotifications();
  const { role } = useRole();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }

    setUpdating(true);
    await updateProfile({ full_name: fullName });
    setUpdating(false);
  };

  const handleNotificationToggle = async (key: string, value: boolean) => {
    await updatePreferences({ [key]: value });
  };

  const handleLogout = async () => {
    await signOut();
    navigate(ROUTES.LOGIN);
  };

  if (profileLoading || prefsLoading) {
    return (
      <Layout title="Profile">
        <LoadingSpinner />
      </Layout>
    );
  }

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
              <Badge variant={role === "pastor" ? "default" : "secondary"}>
                {role === "pastor" ? (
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
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile?.email || user?.email || ""}
                disabled
                className="bg-muted"
              />
            </div>

            <Button 
              onClick={handleSaveProfile} 
              disabled={updating}
              className="w-full sm:w-auto gap-2"
            >
              <Save className="h-4 w-4" />
              {updating ? "Saving..." : "Save Profile"}
            </Button>
          </CardContent>
        </Card>

        {/* Push Notifications Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Push Notifications
            </CardTitle>
            <CardDescription>
              Enable browser push notifications to receive alerts even when the app is closed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isSubscribed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                <Label>Browser Notifications</Label>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {permission === 'granted' ? (isSubscribed ? 'Enabled' : 'Available') : 
                   permission === 'denied' ? 'Blocked' : 'Not enabled'}
                </span>
                {permission === 'granted' && (
                  <Button
                    variant={isSubscribed ? "destructive" : "default"}
                    size="sm"
                    onClick={isSubscribed ? unsubscribe : subscribe}
                    disabled={pushLoading}
                  >
                    {isSubscribed ? 'Disable' : 'Enable'}
                  </Button>
                )}
                {permission === 'default' && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={subscribe}
                    disabled={pushLoading}
                  >
                    Enable
                  </Button>
                )}
              </div>
            </div>
            {permission === 'denied' && (
              <p className="text-sm text-destructive">
                Notifications are blocked. Please enable them in your browser settings.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Notification Preferences Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Choose which notifications you want to receive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="event-created" className="flex-1">
                New Events
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when new events are added
                </p>
              </Label>
              <Switch
                id="event-created"
                checked={preferences?.event_created || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_created', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="event-updated" className="flex-1">
                Event Updates
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when events are modified
                </p>
              </Label>
              <Switch
                id="event-updated"
                checked={preferences?.event_updated || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_updated', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="event-cancelled" className="flex-1">
                Event Cancellations
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when events are cancelled
                </p>
              </Label>
              <Switch
                id="event-cancelled"
                checked={preferences?.event_cancelled || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_cancelled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="event-reminder" className="flex-1">
                Event Reminders
                <p className="text-sm text-muted-foreground font-normal">
                  Get reminded before events start
                </p>
              </Label>
              <Switch
                id="event-reminder"
                checked={preferences?.event_reminder || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_reminder', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* App Info & Actions Card */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="text-sm text-muted-foreground">
              App Version: 1.0.0
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to logout? You'll need to sign in again to access your account.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout}>
                    Logout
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
