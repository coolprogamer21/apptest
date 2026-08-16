import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  MoreHorizontal,
  Pencil,
  Send,
  Trash2,
  X,
  Megaphone,
} from "lucide-react";
import { toast } from "sonner";

import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePosts, Post } from "@/hooks/usePosts";
import { useRole } from "@/hooks/useRole";
import { getAnnouncementRoute } from "@/lib/routes";

const MAX_IMAGE_MB = 5;

const Announcements = () => {
  const { isPastor } = useRole();
  const navigate = useNavigate();
  const { posts, loading, createPost, updatePost, setPublished, deletePost } = usePosts();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Post | null>(null);

  const [editing, setEditing] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editRemoveImage, setEditRemoveImage] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (selected.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Images must be under ${MAX_IMAGE_MB}MB.`);
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const clearImage = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!content.trim() && !file) return;
    setSubmitting(true);
    try {
      await createPost(content.trim(), file);
      setContent("");
      clearImage();
      toast.success("Posted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deletePost(pendingDelete);
      toast.success("Post deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete post");
    } finally {
      setPendingDelete(null);
    }
  };

  const openEdit = (post: Post) => {
    setEditing(post);
    setEditContent(post.content ?? "");
    setEditRemoveImage(false);
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      await updatePost(editing, {
        content: editContent.trim(),
        removeImage: editRemoveImage,
      });
      toast.success("Announcement updated");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update announcement");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePublished = async (post: Post) => {
    try {
      await setPublished(post, !post.published);
      toast.success(post.published ? "Announcement hidden" : "Announcement published");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update visibility");
    }
  };

  return (
    <Layout title="Announcements">
      <PageTransition className="max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-4">
        {isPastor && (
          <div className="rounded-2xl border border-border/40 bg-card p-4 space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share an announcement..."
              className="min-h-[90px] resize-none border-0 bg-muted/40 focus-visible:ring-1"
            />

            {preview && (
              <div className="relative overflow-hidden rounded-xl">
                <img src={preview} alt="Selected attachment preview" className="w-full object-cover" />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove image"
                  className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                <ImagePlus className="h-4 w-4" />
                Photo
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSubmit}
                disabled={submitting || (!content.trim() && !file)}
                className="gap-2 rounded-full px-4"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Post
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-2xl border border-border/40 bg-card p-4 space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-border/40 bg-card p-10 text-center text-muted-foreground">
            <Megaphone className="h-8 w-8 mx-auto mb-3 opacity-60" />
            <p className="text-sm">No announcements yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className={`rounded-2xl border border-border/40 bg-card overflow-hidden ${
                  post.published ? "" : "opacity-70"
                }`}
              >
                <div className="flex items-center justify-between px-4 pt-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">Williamsport Assembly</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                      {!post.published && " · Hidden"}
                    </p>
                  </div>
                  {isPastor && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Announcement options"
                          className="text-muted-foreground"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(post)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleTogglePublished(post)}>
                          {post.published ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-2" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-2" />
                              Publish
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setPendingDelete(post)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(getAnnouncementRoute(post.id))}
                  className="block w-full text-left"
                >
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
                </button>
              </article>
            ))}
          </div>
        )}
      </PageTransition>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit announcement</DialogTitle>
          </DialogHeader>
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="min-h-[120px] resize-none"
          />
          {editing?.imageUrl && !editRemoveImage && (
            <div className="relative overflow-hidden rounded-xl">
              <img src={editing.imageUrl} alt="Current attachment" className="w-full object-cover" />
              <button
                type="button"
                onClick={() => setEditRemoveImage(true)}
                aria-label="Remove image"
                className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {editRemoveImage && (
            <p className="text-xs text-muted-foreground">Image will be removed when you save.</p>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={savingEdit}>
              {savingEdit && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Announcements;
