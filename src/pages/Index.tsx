import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { Calendar, Bell, Users } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    { icon: Calendar, label: "Church Events", desc: "Browse upcoming services & activities" },
    { icon: Bell, label: "Notifications", desc: "Get alerts for new events" },
    { icon: Users, label: "Community", desc: "Stay connected with your congregation" },
  ];

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
          <div className="flex flex-col items-center text-center space-y-10">
            {/* Hero */}
            <div className="space-y-4 animate-fade-in">
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                Williamsport Assembly
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Stay connected with your church community. View events, receive notifications, and never miss what's happening.
              </p>
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto animate-fade-in-up" style={{ animationDelay: "150ms" }}>
              <Button
                size="lg"
                onClick={() => navigate(ROUTES.LOGIN)}
                className="h-12 px-8 rounded-xl text-base font-medium shadow-lg shadow-primary/15"
              >
                Sign In
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate(ROUTES.CALENDAR)}
                className="h-12 px-8 rounded-xl text-base font-medium"
              >
                View Calendar
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full animate-fade-in-up" style={{ animationDelay: "300ms" }}>
              {features.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-card border border-border/50">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="font-semibold text-sm">{item.label}</span>
                  <span className="text-xs text-muted-foreground text-center">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
};

export default Index;
