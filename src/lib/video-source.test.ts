import { describe, expect, it } from "vitest";
import { getEmbedUrl, parseVideoUrl } from "./video-source";

describe("parseVideoUrl", () => {
  it("reads YouTube watch, short and youtu.be links and uses YouTube's own thumbnail", () => {
    for (const link of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?si=abc",
      "https://youtube.com/shorts/dQw4w9WgXcQ",
    ]) {
      const v = parseVideoUrl(link);
      expect(v?.type).toBe("youtube");
      expect(v?.embedId).toBe("dQw4w9WgXcQ");
      expect(v?.thumbnailUrl).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
    }
  });

  it("reads Google Drive file links", () => {
    const v = parseVideoUrl("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing");
    expect(v?.type).toBe("drive");
    expect(v?.embedId).toBe("1AbCdEfGhIjKlMnOp");
    expect(getEmbedUrl("drive", v?.embedId ?? null)).toBe(
      "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview",
    );
  });

  it("treats other web links as direct video files whose thumbnail is captured from the video", () => {
    const v = parseVideoUrl("https://cdn.example.com/clip.mp4");
    expect(v?.type).toBe("direct");
    expect(v?.thumbnailUrl).toBeNull();
  });

  it("rejects text that is not a web link", () => {
    expect(parseVideoUrl("hello")).toBeNull();
    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
  });
});
