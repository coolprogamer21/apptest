import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Post {
  id: string;
  author_id: string;
  content: string;
  image_path: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  imageUrl?: string | null;
}

const BUCKET = "post-images";

const withSignedUrls = async (posts: Post[]): Promise<Post[]> => {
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

const fetchPosts = async (): Promise<Post[]> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return withSignedUrls((data ?? []) as Post[]);
};

const fetchPost = async (id: string): Promise<Post | null> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  const [post] = await withSignedUrls([data as Post]);
  return post;
};

type NotifyAction = "created" | "updated" | "deleted";

/**
 * Sends the announcement push. The idempotency key is deterministic for the
 * logical event, so retries (or a double-invoke) can never deliver twice.
 */
const notifyAnnouncement = async (
  action: NotifyAction,
  postId: string,
  preview?: string
) => {
  const idempotencyKey = `announcement:${action}:${postId}`;
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { data, error } = await supabase.functions.invoke("send-announcement-notification", {
        body: {
          action,
          post_id: postId,
          preview: preview?.slice(0, 140),
          idempotency_key: idempotencyKey,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (error) throw error;
      console.log("Announcement notification result:", data);
      return true;
    } catch (err) {
      console.error(`Announcement notification attempt ${attempt} failed:`, err);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 800));
    }
  }
  return false;
};

export const usePost = (id?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["post", id],
    queryFn: () => fetchPost(id as string),
    enabled: !!id,
  });

  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`post-${id}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts", filter: `id=eq.${id}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["post", id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, queryClient]);

  return {
    post: query.data ?? null,
    loading: query.isLoading,
    error: query.error as Error | null,
  };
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

  const invalidate = async (id?: string) => {
    await queryClient.invalidateQueries({ queryKey: ["posts"] });
    if (id) await queryClient.invalidateQueries({ queryKey: ["post", id] });
  };

  const uploadImage = async (userId: string, file: File) => {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { cacheControl: "3600", upsert: false });
    if (uploadError) throw uploadError;
    return path;
  };

  const createPost = async (content: string, file: File | null) => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) throw new Error("You must be signed in to post.");

    const imagePath = file ? await uploadImage(userId, file) : null;

    const { data, error } = await supabase
      .from("posts")
      .insert({ author_id: userId, content, image_path: imagePath })
      .select("id")
      .single();

    if (error) throw error;
    await notifyAnnouncement("created", data.id, content);
    await invalidate(data.id);
  };

  const updatePost = async (
    post: Post,
    updates: { content?: string; file?: File | null; removeImage?: boolean }
  ) => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) throw new Error("You must be signed in.");

    const patch: { content?: string; image_path?: string | null } = {};
    if (updates.content !== undefined) patch.content = updates.content;

    let oldImageToRemove: string | null = null;

    if (updates.file) {
      patch.image_path = await uploadImage(userId, updates.file);
      oldImageToRemove = post.image_path;
    } else if (updates.removeImage) {
      patch.image_path = null;
      oldImageToRemove = post.image_path;
    }

    const { error } = await supabase.from("posts").update(patch).eq("id", post.id);
    if (error) throw error;

    if (oldImageToRemove) {
      await supabase.storage.from(BUCKET).remove([oldImageToRemove]);
    }

    await invalidate(post.id);
  };

  const setPublished = async (post: Post, published: boolean) => {
    const { error } = await supabase.from("posts").update({ published }).eq("id", post.id);
    if (error) throw error;
    await invalidate(post.id);
  };

  const deletePost = async (post: Post) => {
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) throw error;
    if (post.image_path) {
      await supabase.storage.from(BUCKET).remove([post.image_path]);
    }
    await notifyAnnouncement("deleted", post.id);
    await invalidate(post.id);
  };

  return {
    posts: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
    createPost,
    updatePost,
    setPublished,
    deletePost,
  };
};
