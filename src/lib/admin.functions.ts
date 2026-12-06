import { createServerFn } from "@tanstack/react-start";
import { parseVideoUrl } from "./video-source";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdminRole } from "./admin-access";

export const checkAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdminRole(context.supabase, context.userId);
    return { ok: true as const };
  });

const MAX_THUMB_CHARS = 600_000;

export const addVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { url: string; title: string; description?: string; thumbnail?: string | null }) => {
      const title = String(input?.title ?? "").trim();
      if (!title || title.length > 200) throw new Error("শিরোনাম দিন (২০০ অক্ষরের মধ্যে)");
      const description = String(input?.description ?? "").trim().slice(0, 2000);
      const parsed = parseVideoUrl(String(input?.url ?? ""));
      if (!parsed) throw new Error("সঠিক ভিডিও লিংক দিন");
      let thumbnail: string | null = null;
      const t = input?.thumbnail;
      if (typeof t === "string" && t) {
        const ok = t.startsWith("data:image/jpeg;base64,") || t.startsWith("https://");
        if (!ok || t.length > MAX_THUMB_CHARS) throw new Error("থাম্বনেইল ঠিক নেই");
        thumbnail = t;
      }
      return { title, description, parsed, thumbnail };
    },
  )
  .handler(async ({ data, context }) => {
    await assertAdminRole(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("videos")
      .insert({
        title: data.title,
        description: data.description || null,
        video_url: data.parsed.url,
        source_type: data.parsed.type,
        embed_id: data.parsed.embedId,
        thumbnail_url: data.thumbnail ?? data.parsed.thumbnailUrl,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const deleteVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => ({
    id: String(input?.id ?? ""),
  }))
  .handler(async ({ data, context }) => {
    await assertAdminRole(context.supabase, context.userId);
    const { error } = await context.supabase.from("videos").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const getAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdminRole(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("profiles").select("display_name, avatar_url").eq("id", context.userId).single();
    if (error) throw new Error("ব্যক্তিগত তথ্য লোড করা যায়নি");
    return data;
  });

export const saveAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { display_name: string; avatar_url: string }) => {
    const display_name = String(input.display_name ?? "").trim().slice(0, 100);
    const avatar_url = String(input.avatar_url ?? "").trim();
    if (avatar_url && !/^https:\/\//.test(avatar_url)) throw new Error("ছবির সঠিক HTTPS লিংক দিন");
    if (avatar_url.length > 2000) throw new Error("ছবির লিংক অনেক বড়");
    return { display_name, avatar_url };
  })
  .handler(async ({ data, context }) => {
    await assertAdminRole(context.supabase, context.userId);
    const { error } = await context.supabase.from("profiles").update(data).eq("id", context.userId);
    if (error) throw new Error("ব্যক্তিগত তথ্য সংরক্ষণ করা যায়নি");
    return { ok: true };
  });
