import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { Calendar, Bell, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <Layout showBottomNav={false}>
      <div className="max-w-screen-xl mx-auto px-4 py-12 sm:py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <div className="space-y-4 animate-fade-in-up">
            <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent leading-tight">
              Williamsport Assembly
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Stay connected with your church community. View upcoming events, receive notifications, and never miss what's happening.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto animate-fade-in-up" style={{ animationDelay: "200ms" }}>
            <Button 
              size="lg" 
              onClick={() => navigate(ROUTES.LOGIN)}
              className="h-12 px-8 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
            >
              Sign In
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate(ROUTES.CALENDAR)}
              className="h-12 px-8 text-base hover:-translate-y-0.5 transition-all duration-300"
            >
              View Calendar
            </Button>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full max-w-2xl mt-8 animate-fade-in-up" style={{ animationDelay: "400ms" }}>
            {[
              { icon: Calendar, label: "Church Events", desc: "Browse upcoming services & activities" },
              { icon: Bell, label: "Notifications", desc: "Get alerts for new events" },
              { icon: Users, label: "Community", desc: "Stay connected with your congregation" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border/50">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="font-semibold text-sm">{item.label}</span>
                <span className="text-xs text-muted-foreground text-center">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
