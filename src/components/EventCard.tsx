import { Calendar, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { getEventRoute } from "@/lib/routes";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { useHaptics } from "@/hooks/useHaptics";
import { parseLocalDate } from "@/lib/date";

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
    <button
      className="group w-full text-left rounded-2xl overflow-hidden border border-border/50 bg-card transition-[transform,box-shadow,border-color] duration-200 ease-out tap-highlight-none touch-manipulation hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
      onClick={handleClick}
    >
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base sm:text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors duration-150">
            {title}
          </h3>
          <Badge variant="secondary" className="shrink-0 text-[10px] sm:text-xs font-medium rounded-full px-2.5">
            {category}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs sm:text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary/60" />
            {format(parseLocalDate(date), "EEE, MMM d")}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary/60" />
            {formatTime12Hour(time)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary/60" />
            <span className="truncate max-w-[140px]">{location}</span>
          </span>
        </div>

        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground/80 line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </button>
  );
};
