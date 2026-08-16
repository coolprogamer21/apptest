import { useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import { ArrowLeft, EyeOff, Megaphone } from "lucide-react";

import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePost } from "@/hooks/usePosts";
import { ROUTES } from "@/lib/routes";

const AnnouncementDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { post, loading } = usePost(id);

  return (
    <Layout title="Announcement">
      <PageTransition className="max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-4">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 -ml-2"
          onClick={() => navigate(ROUTES.ANNOUNCEMENTS)}
        >
          <ArrowLeft className="h-4 w-4" />
          Announcements
        </Button>

        {loading ? (
          <div className="rounded-2xl border border-border/40 bg-card p-4 space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !post ? (
          <div className="rounded-2xl border border-border/40 bg-card p-10 text-center text-muted-foreground">
            <Megaphone className="h-8 w-8 mx-auto mb-3 opacity-60" />
            <p className="text-sm">This announcement is no longer available</p>
          </div>
        ) : (
          <article className="rounded-2xl border border-border/40 bg-card overflow-hidden">
            <div className="px-4 pt-4">
              <p className="text-sm font-semibold text-foreground">Williamsport Assembly</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(post.created_at), "MMM d, yyyy 'at' h:mm a")}
              </p>
              {!post.published && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  <EyeOff className="h-3 w-3" /> Hidden
                </span>
              )}
            </div>

            {post.content && (
              <p className="px-4 py-3 text-sm text-foreground whitespace-pre-wrap break-words">
                {post.content}
              </p>
            )}

            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt="Announcement attachment"
                loading="lazy"
                className="w-full object-cover"
              />
            )}
          </article>
        )}
      </PageTransition>
    </Layout>
  );
};

export default AnnouncementDetails;
