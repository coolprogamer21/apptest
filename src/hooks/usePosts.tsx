import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Post {
  id: string;
  author_id: string;
  content: string;
  image_path: string | null;
  created_at: string;
  updated_at: string;
  imageUrl?: string | null;
}

const BUCKET = "post-images";

const fetchPosts = async (): Promise<Post[]> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const posts = (data ?? []) as Post[];
  const paths = posts.map((p) => p.image_path).filter(Boolean) as string[];

  if (paths.length === 0) return posts;

  const { data: signed } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, 60 * 60);

  const urlByPath = new Map<string, string>();
  signed?.forEach((s) => {
    if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
  });

  return posts.map((p) => ({
    ...p,
    imageUrl: p.image_path ? urlByPath.get(p.image_path) ?? null : null,
  }));
};

const notifyAnnouncement = async (action: "created" | "deleted", preview?: string) => {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { data, error } = await supabase.functions.invoke("send-announcement-notification", {
        body: { action, preview: preview?.slice(0, 140) },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (error) throw error;
      console.log("Announcement notification sent:", data);
      return true;
    } catch (err) {
      console.error(`Announcement notification attempt ${attempt} failed:`, err);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 800));
    }
  }
  return false;
};


export const usePosts = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    const channel = supabase
      .channel(`posts-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["posts"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const createPost = async (content: string, file: File | null) => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) throw new Error("You must be signed in to post.");

    let imagePath: string | null = null;

    if (file) {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      imagePath = path;
    }

    const { error } = await supabase
      .from("posts")
      .insert({ author_id: userId, content, image_path: imagePath });

    if (error) throw error;
    await notifyAnnouncement("created", content);
    await queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  const deletePost = async (post: Post) => {
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) throw error;
    if (post.image_path) {
      await supabase.storage.from(BUCKET).remove([post.image_path]);
    }
    await notifyAnnouncement("deleted");
    await queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  return {
    posts: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
    createPost,
    deletePost,
  };
};
