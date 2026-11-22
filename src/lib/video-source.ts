export type VideoSourceType = "youtube" | "vimeo" | "drive" | "direct";

export interface ParsedVideo {
  type: VideoSourceType;
  /** Normalized link that was pasted. */
  url: string;
  /** Provider id for embeddable sources, null for direct files. */
  embedId: string | null;
  /** Thumbnail the provider generates from the video, null when it must be captured from the file. */
  thumbnailUrl: string | null;
}

export const SOURCE_LABELS: Record<VideoSourceType, string> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  drive: "Google Drive",
  direct: "সরাসরি ভিডিও ফাইল",
};

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

function youtubeId(u: URL): string | null {
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  if (host === "youtu.be") {
    const id = u.pathname.split("/")[1] ?? "";
    return YT_ID.test(id) ? id : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const v = u.searchParams.get("v");
    if (v && YT_ID.test(v)) return v;
    const parts = u.pathname.split("/").filter(Boolean);
    const [kind, id] = parts;
    if (kind && id && ["embed", "shorts", "live", "v"].includes(kind) && YT_ID.test(id)) return id;
  }
  return null;
}

function vimeoId(u: URL): string | null {
  const host = u.hostname.replace(/^www\./, "");
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;
  const match = u.pathname.match(/(?:^|\/)(\d{6,})(?:\/|$)/);
  return match?.[1] ?? null;
}

function driveId(u: URL): string | null {
  if (u.hostname !== "drive.google.com") return null;
  const match = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/);
  if (match?.[1]) return match[1];
  const id = u.searchParams.get("id");
  return id && /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : null;
}

/** Reads a pasted link and works out how to play it and where its thumbnail comes from. */
export function parseVideoUrl(raw: string): ParsedVideo | null {
  const text = raw.trim();
  if (!text) return null;
  let u: URL;
  try {
    u = new URL(text);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;

  const yt = youtubeId(u);
  if (yt) {
    return {
      type: "youtube",
      url: text,
      embedId: yt,
      thumbnailUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    };
  }
  const vm = vimeoId(u);
  if (vm) {
    return { type: "vimeo", url: text, embedId: vm, thumbnailUrl: `https://vumbnail.com/${vm}.jpg` };
  }
  const dr = driveId(u);
  if (dr) {
    return {
      type: "drive",
      url: text,
      embedId: dr,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${dr}&sz=w1280`,
    };
  }
  return { type: "direct", url: text, embedId: null, thumbnailUrl: null };
}

/** Player URL for embeddable sources; null means play the file with a <video> element. */
export function getEmbedUrl(type: string, embedId: string | null): string | null {
  if (!embedId) return null;
  switch (type) {
    case "youtube":
      return `https://www.youtube.com/embed/${embedId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    case "vimeo":
      return `https://player.vimeo.com/video/${embedId}?autoplay=1&title=0&byline=0`;
    case "drive":
      return `https://drive.google.com/file/d/${embedId}/preview`;
    default:
      return null;
  }
}
