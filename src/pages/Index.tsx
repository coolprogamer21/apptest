import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

const Index = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-foreground">
            Welcome to Williamsport AG
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Stay connected with your church community. View upcoming events, receive notifications, and never miss what's happening.
          </p>
          <div className="flex gap-4 justify-center mt-8">
            <Button size="lg" onClick={() => navigate(ROUTES.LOGIN)}>
              Sign In
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate(ROUTES.CALENDAR)}>
              View Calendar
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
