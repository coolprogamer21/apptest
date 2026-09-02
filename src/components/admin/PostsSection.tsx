import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Search, Trash2, Eye, EyeOff, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { usePosts, type Post } from "@/hooks/usePosts";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { getAnnouncementRoute } from "@/lib/routes";

export const PostsSection = () => {
  const navigate = useNavigate();
  const { posts, loading, setPublished, deletePost } = usePosts();
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredPosts = posts.filter((post) =>
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = async (post: Post) => {
    try {
      setBusyId(post.id);
      await setPublished(post, !post.published);
      toast.success(post.published ? "Post hidden" : "Post published");
    } catch {
      toast.error("Failed to update post");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: Post) => {
    try {
      setBusyId(post.id);
      await deletePost(post);
      toast.success("Post deleted");
    } catch {
      toast.error("Failed to delete post");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search posts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="space-y-2">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="rounded-2xl">
            <CardContent className="p-3 flex items-start gap-3">
              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt=""
                  loading="lazy"
                  className="h-12 w-12 rounded-xl object-cover shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm line-clamp-2">{post.content}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(post.created_at), "MMM d, yyyy")}
                  </span>
                  {!post.published && (
                    <Badge variant="outline" className="text-[10px]">
                      Hidden
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => navigate(getAnnouncementRoute(post.id))}
                  aria-label="View post"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={busyId === post.id}
                  onClick={() => handleToggle(post)}
                  aria-label={post.published ? "Hide post" : "Publish post"}
                >
                  {post.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={busyId === post.id}
                      aria-label="Delete post"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete post?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This announcement will be permanently removed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(post)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredPosts.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No posts found</p>
        )}
      </div>
    </div>
  );
};
