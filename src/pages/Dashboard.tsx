import { Layout } from "@/components/Layout";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Bell, Users, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

export default function Dashboard() {
  const navigate = useNavigate();

  const quickActions = [
    { icon: Calendar, label: "View Calendar", path: ROUTES.CALENDAR },
    { icon: Bell, label: "Notifications", path: ROUTES.NOTIFICATIONS },
    { icon: Users, label: "My Profile", path: ROUTES.PROFILE },
    { icon: BookOpen, label: "Resources", path: "#" },
  ];

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-8">
        {/* Welcome Section */}
        <Card className="bg-gradient-to-br from-primary/10 via-background to-accent/20 border-primary/20">
          <CardContent className="pt-6">
            <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
            <p className="text-muted-foreground text-lg">
              Stay connected with your church community
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="h-24 flex-col gap-2 hover:bg-primary/5 hover:border-primary"
              onClick={() => navigate(action.path)}
            >
              <action.icon className="h-6 w-6" />
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>

        {/* Upcoming Events */}
        <UpcomingEvents />
      </div>
    </Layout>
  );
}
