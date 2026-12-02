import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { getEventRoute } from "@/lib/routes";
import { MapPin, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useHaptics } from "@/hooks/useHaptics";

interface EventPopupProps {
  date: Date | null;
  events: Event[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EventPopup({ date, events, open, onOpenChange }: EventPopupProps) {
  const navigate = useNavigate();
  const { impactFeedback, selectionFeedback } = useHaptics();

  if (!date) return null;

  const handleEventClick = (eventId: string) => {
    impactFeedback("light");
    onOpenChange(false);
    navigate(getEventRoute(eventId));
  };

  const handleClose = () => {
    selectionFeedback();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md mx-auto rounded-2xl p-0 overflow-hidden border-border/50 shadow-2xl animate-scale-in">
        <DialogHeader className="p-4 pb-3 border-b bg-gradient-to-r from-primary/10 to-secondary/5">
          <DialogTitle className="text-lg font-bold text-foreground">
            {format(date, "EEEE, MMMM d, yyyy")}
          </DialogTitle>
          <p className="text-sm text-muted-foreground font-medium">
            {events.length} event{events.length !== 1 ? "s" : ""} scheduled
          </p>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh]">
          <div className="p-4 space-y-3">
            {events.map((event, index) => (
              <button
                key={event.id}
                onClick={() => handleEventClick(event.id)}
                className="group w-full text-left p-4 rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:bg-accent/30 hover:shadow-lg transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out space-y-2.5 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none animate-fade-in-up motion-reduce:animate-none tap-highlight-none"
                style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-base leading-tight group-hover:text-primary transition-colors duration-150">{event.title}</h3>
                  <Badge variant="secondary" className="shrink-0 text-xs font-medium">
                    {event.category}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary/70" />
                    {formatTime12Hour(event.time)}
                  </span>
                  {event.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary/70" />
                      <span className="truncate max-w-[150px]">{event.location}</span>
                    </span>
                  )}
                </div>

                {event.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 opacity-80">
                    {event.description}
                  </p>
                )}
              </button>
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 pt-3 border-t bg-muted/20">
          <Button 
            variant="outline" 
            className="w-full h-11 font-medium hover:bg-muted transition-colors duration-150" 
            onClick={handleClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
