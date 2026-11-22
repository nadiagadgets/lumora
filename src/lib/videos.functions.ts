import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export interface VideoDTO {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  source_type: string;
  embed_id: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

const COLUMNS = "id, title, description, video_url, source_type, embed_id, thumbnail_url, created_at";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listVideos = createServerFn({ method: "GET" }).handler(async (): Promise<VideoDTO[]> => {
  const { data, error } = await publicClient()
    .from("videos")
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getVideo = createServerFn({ method: "GET" })
  .inputValidator((input: { id: string }) => {
    if (typeof input?.id !== "string") throw new Error("Invalid id");
    return { id: input.id };
  })
  .handler(async ({ data }): Promise<VideoDTO | null> => {
    if (!UUID.test(data.id)) return null;
    const { data: row, error } = await publicClient()
      .from("videos")
      .select(COLUMNS)
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row ?? null;
  });

/** Looks up a video's title from YouTube or Vimeo so the admin doesn't have to type it. */
export const fetchVideoTitle = createServerFn({ method: "POST" })
  .inputValidator((input: { type: string; id: string }) => {
    if (!["youtube", "vimeo"].includes(input?.type)) throw new Error("Unsupported");
    if (!/^[A-Za-z0-9_-]{5,20}$/.test(input?.id ?? "")) throw new Error("Invalid id");
    return { type: input.type, id: input.id };
  })
  .handler(async ({ data }): Promise<{ title: string | null }> => {
    const endpoint =
      data.type === "youtube"
        ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${data.id}`)}`
        : `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${data.id}`)}`;
    try {
      const res = await fetch(endpoint);
      if (!res.ok) return { title: null };
      const json = (await res.json()) as { title?: unknown };
      return { title: typeof json.title === "string" ? json.title : null };
    } catch {
      return { title: null };
    }
  });
