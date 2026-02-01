import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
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
import { useTheme } from "@/hooks/useTheme";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { LogOut, Bell, BellOff, Save, User, Shield, Camera, Sun, Moon, Monitor } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PushStatusDebug } from "@/components/PushStatusDebug";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { supabase } from "@/integrations/supabase/client";

export default function Profile() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading, updateProfile, refetch } = useProfile();
  const { preferences, loading: prefsLoading, updatePreferences } = useNotificationPreferences();
  const { permission, isSubscribed, subscribe, unsubscribe, loading: pushLoading } = usePushNotifications();
  const { role } = useRole();
  const { theme, setTheme } = useTheme();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile with avatar URL
      await updateProfile({ avatar_url: `${publicUrl}?t=${Date.now()}` });
      await refetch();
      toast.success("Profile picture updated!");
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      toast.error(error.message || "Failed to upload image");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleNotificationToggle = async (key: string, value: boolean) => {
    await updatePreferences({ [key]: value });
  };

  const handleLogout = async () => {
    await signOut();
    navigate(ROUTES.LOGIN);
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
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
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* User Info Card */}
        <Card className="animate-fade-in">
          <CardHeader className="pb-3 sm:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <CardTitle className="text-lg sm:text-xl">Profile Information</CardTitle>
              </div>
              <Badge variant={role === "pastor" ? "default" : "secondary"} className="w-fit">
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
          <CardContent className="space-y-5 sm:space-y-6 px-3 sm:px-6">
            {/* Avatar Section */}
            <div className="flex flex-col items-center sm:flex-row sm:items-start gap-4">
              <div className="relative group">
                <Avatar className="h-20 w-20 sm:h-24 sm:w-24">
                  <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "Profile"} />
                  <AvatarFallback className="text-xl sm:text-2xl bg-primary/10 text-primary">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {uploadingAvatar ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <Camera className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm text-muted-foreground">Profile Picture</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="mt-2 h-9"
                >
                  {uploadingAvatar ? "Uploading..." : "Change Photo"}
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm">Full Name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile?.email || user?.email || ""}
                  disabled
                  className="bg-muted h-11"
                />
              </div>

              <Button 
                onClick={handleSaveProfile} 
                disabled={updating}
                className="w-full sm:w-auto gap-2 h-11"
              >
                <Save className="h-4 w-4" />
                {updating ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Push Notifications Card */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              Push Notifications
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Enable browser push notifications to receive alerts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-3 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {isSubscribed ? <Bell className="h-4 w-4 shrink-0" /> : <BellOff className="h-4 w-4 shrink-0" />}
                <Label className="text-sm">Browser Notifications</Label>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs sm:text-sm text-muted-foreground hidden sm:inline">
                  {permission === 'granted' ? (isSubscribed ? 'Enabled' : 'Available') : 
                   permission === 'denied' ? 'Blocked' : 'Not enabled'}
                </span>
                {permission === 'granted' && (
                  <Button
                    variant={isSubscribed ? "destructive" : "default"}
                    size="sm"
                    onClick={isSubscribed ? unsubscribe : subscribe}
                    disabled={pushLoading}
                    className="h-8 text-xs sm:text-sm"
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
                    className="h-8 text-xs sm:text-sm"
                  >
                    Enable
                  </Button>
                )}
              </div>
            </div>
            {permission === 'denied' && (
              <p className="text-xs sm:text-sm text-destructive">
                Notifications are blocked. Please enable them in your browser settings.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Notification Preferences Card */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Choose which notifications you want to receive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-3 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="event-created" className="flex-1 cursor-pointer">
                <span className="text-sm font-medium">New Events</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
                  Get notified when new events are added
                </p>
              </Label>
              <Switch
                id="event-created"
                checked={preferences?.event_created || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_created', checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="event-updated" className="flex-1 cursor-pointer">
                <span className="text-sm font-medium">Event Updates</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
                  Get notified when events are modified
                </p>
              </Label>
              <Switch
                id="event-updated"
                checked={preferences?.event_updated || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_updated', checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="event-cancelled" className="flex-1 cursor-pointer">
                <span className="text-sm font-medium">Event Cancellations</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
                  Get notified when events are cancelled
                </p>
              </Label>
              <Switch
                id="event-cancelled"
                checked={preferences?.event_cancelled || false}
                onCheckedChange={(checked) => handleNotificationToggle('event_cancelled', checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="event-reminder" className="flex-1 cursor-pointer">
                <span className="text-sm font-medium">Event Reminders</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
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

        {/* Appearance Card */}
        <Card className="animate-fade-in">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Sun className="h-4 w-4 sm:h-5 sm:w-5" />
              Appearance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Customize how the app looks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-3 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <Label className="flex-1">
                <span className="text-sm font-medium">Theme</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">
                  Choose your preferred color scheme
                </p>
              </Label>
              <Select value={theme} onValueChange={(value: "light" | "dark" | "system") => setTheme(value)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <span className="flex items-center gap-2">
                      <Sun className="h-4 w-4" />
                      Light
                    </span>
                  </SelectItem>
                  <SelectItem value="dark">
                    <span className="flex items-center gap-2">
                      <Moon className="h-4 w-4" />
                      Dark
                    </span>
                  </SelectItem>
                  <SelectItem value="system">
                    <span className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      System
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Push Status Debug Card */}
        <PushStatusDebug />

        {/* App Info & Actions Card */}
        <Card>
          <CardContent className="pt-4 sm:pt-6 space-y-4 px-3 sm:px-6">
            <div className="text-xs sm:text-sm text-muted-foreground">
              App Version: 1.0.0
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full gap-2 h-11">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-[90vw] sm:max-w-lg mx-4">
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to logout? You'll need to sign in again to access your account.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                  <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="w-full sm:w-auto">
                    Logout
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
        </div>
      </PageTransition>
    </Layout>
  );
}