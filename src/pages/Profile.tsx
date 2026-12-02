import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useRole } from "@/hooks/useRole";
import { useTheme } from "@/hooks/useTheme";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { LogOut, Save, Shield, Camera, Sun, Moon, Monitor, Eye } from "lucide-react";
import { Switch } from "@/components/ui/switch";

import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";

export default function Profile() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading, updateProfile, refetch } = useProfile();
  const { role, isActualPastor, viewAsMember, setViewAsMember } = useRole();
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
    if (!file.type.startsWith('image/')) { toast.error("Please select an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be less than 5MB"); return; }

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
      await updateProfile({ avatar_url: `${publicUrl}?t=${Date.now()}` });
      await refetch();
      toast.success("Profile picture updated!");
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      toast.error(error.message || "Failed to upload image");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLogout = async () => { await signOut(); };

  const getInitials = () => {
    if (profile?.full_name) return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  if (profileLoading) {
    return (
      <Layout title="Profile">
        <LoadingSpinner />
      </Layout>
    );
  }

  const themeOptions = [
    { value: "light", icon: Sun, label: "Light" },
    { value: "dark", icon: Moon, label: "Dark" },
    { value: "system", icon: Monitor, label: "System" },
  ] as const;

  return (
    <Layout title="Profile">
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">

          {/* Avatar + Name Header */}
          <div className="flex flex-col items-center text-center animate-fade-in">
            <div className="relative group mb-3">
              <Avatar className="h-24 w-24 sm:h-28 sm:w-28 ring-4 ring-background shadow-lg">
                <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "Profile"} />
                <AvatarFallback className="text-2xl sm:text-3xl bg-primary/10 text-primary font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
              >
                {uploadingAvatar ? <LoadingSpinner size="sm" /> : <Camera className="h-4 w-4" />}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </div>
            <h2 className="text-lg font-bold">{profile?.full_name || "Your Name"}</h2>
            <p className="text-sm text-muted-foreground">{profile?.email || user?.email}</p>
            <Badge
              variant={role === "pastor" ? "default" : "secondary"}
              className="mt-2 rounded-full px-3 text-xs"
            >
              {role === "pastor" ? (
                <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> Pastor</span>
              ) : "Member"}
            </Badge>
          </div>

          {/* Profile Form */}
          <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 space-y-4 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Profile</h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-sm">Full Name</Label>
                <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm">Email</Label>
                <Input id="email" type="email" value={profile?.email || user?.email || ""} disabled className="bg-muted/50 h-11 rounded-xl" />
              </div>
              <Button onClick={handleSaveProfile} disabled={updating} className="w-full h-11 rounded-xl gap-2 font-medium">
                <Save className="h-4 w-4" />
                {updating ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>

          {/* Appearance */}
          <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 space-y-4 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Appearance</h3>
            <div className="grid grid-cols-3 gap-2">
              {themeOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-[transform,background-color,border-color,color] duration-150 ease-out tap-highlight-none active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                    theme === opt.value
                      ? "border-primary bg-primary/5"
                      : "border-border/50 hover:border-border"
                  )}
                >
                  <opt.icon className={cn("h-5 w-5", theme === opt.value ? "text-primary" : "text-muted-foreground")} />
                  <span className={cn("text-xs font-medium", theme === opt.value ? "text-primary" : "text-muted-foreground")}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Pastor view mode */}
          {isActualPastor && (
            <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 space-y-3 animate-fade-in-up" style={{ animationDelay: "250ms" }}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">View Mode</h3>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Eye className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm">View as member</span>
                </div>
                <Switch
                  checked={viewAsMember}
                  onCheckedChange={(checked) => {
                    setViewAsMember(checked);
                    toast.success(checked ? "Viewing as a member" : "Pastor tools restored");
                  }}
                />
              </div>
            </div>
          )}


          {/* Logout */}
          <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 space-y-3 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
            <p className="text-xs text-muted-foreground">App Version 1.0.0</p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full h-11 rounded-xl gap-2 text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive font-medium">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl max-w-[90vw] sm:max-w-md">
                <AlertDialogHeader>
                  <AlertDialogTitle>Sign Out</AlertDialogTitle>
                  <AlertDialogDescription>Are you sure you want to sign out?</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="rounded-full">Sign Out</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

        </div>
      </PageTransition>
    </Layout>
  );
}
