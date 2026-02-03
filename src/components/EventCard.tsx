import { Calendar, MapPin, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { getEventRoute } from "@/lib/routes";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { useHaptics } from "@/hooks/useHaptics";

interface EventCardProps {
  event: Event;
}

export const EventCard = ({ event }: EventCardProps) => {
  const { id, title, date, time, location, category, description } = event;
  const navigate = useNavigate();
  const { impactFeedback } = useHaptics();

  const handleClick = () => {
    impactFeedback("light");
    navigate(getEventRoute(id));
  };

  return (
    <Card 
      className="group cursor-pointer overflow-hidden border-border/50 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 ease-out hover:-translate-y-1 active:translate-y-0 active:scale-[0.98]"
      onClick={handleClick}
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-transparent transition-all duration-300 pointer-events-none" />
      
      <CardHeader className="relative pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base sm:text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors duration-300">{title}</CardTitle>
          <Badge variant="secondary" className="shrink-0 text-[10px] sm:text-xs h-5 sm:h-6 font-medium">{category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="relative space-y-1.5 sm:space-y-2 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-primary/70" />
          <span className="truncate">{format(new Date(date), "EEE, MMM d, yyyy")}</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-primary/70" />
          <span>{formatTime12Hour(time)}</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-primary/70" />
          <span className="truncate">{location}</span>
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mt-1.5 sm:mt-2 opacity-80">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
