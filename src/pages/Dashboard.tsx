import { Layout } from "@/components/Layout";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Bell, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

export default function Dashboard() {
  const navigate = useNavigate();

  const quickActions = [
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS },
    { icon: Users, label: "Profile", path: ROUTES.PROFILE },
  ];

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-8">
        {/* Welcome Section */}
        <Card className="bg-gradient-to-br from-primary/10 via-background to-accent/20 border-primary/20">
          <CardContent className="pt-4 pb-4 sm:pt-6 sm:pb-6">
            <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">Welcome Back!</h1>
            <p className="text-muted-foreground text-sm sm:text-lg">
              Stay connected with your church community
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions - optimized touch targets */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="h-20 sm:h-24 flex-col gap-1.5 sm:gap-2 hover:bg-primary/5 hover:border-primary active:scale-95 transition-all"
              onClick={() => navigate(action.path)}
            >
              <action.icon className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-xs sm:text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>

        {/* Upcoming Events */}
        <UpcomingEvents />
      </div>
    </Layout>
  );
}
