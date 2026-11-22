import { createServerFn } from "@tanstack/react-start";
import { parseVideoUrl } from "./video-source";

/** Compares without leaking timing information about how many characters matched. */
function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function assertAdmin(password: unknown) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected) throw new Error("এডমিন পাসওয়ার্ড সেট করা নেই");
  if (typeof password !== "string" || !safeEqual(password, expected)) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 800));
    throw new Error("ভুল পাসওয়ার্ড");
  }
}

export const checkAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string }) => ({ password: String(input?.password ?? "") }))
  .handler(async ({ data }) => {
    await assertAdmin(data.password);
    return { ok: true as const };
  });

const MAX_THUMB_CHARS = 600_000;

export const addVideo = createServerFn({ method: "POST" })
  .inputValidator(
    (input: { password: string; url: string; title: string; description?: string; thumbnail?: string | null }) => {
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
      return { password: String(input?.password ?? ""), title, description, parsed, thumbnail };
    },
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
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
  .inputValidator((input: { password: string; id: string }) => ({
    password: String(input?.password ?? ""),
    id: String(input?.id ?? ""),
  }))
  .handler(async ({ data }) => {
    await assertAdmin(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("videos").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
