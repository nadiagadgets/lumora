import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Link2, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { parseVideoUrl, SOURCE_LABELS } from "@/lib/video-source";
import { captureFrame } from "@/lib/capture-thumbnail";
import { addVideo } from "@/lib/admin.functions";
import { fetchVideoTitle } from "@/lib/videos.functions";

export function AddVideoForm({ password, onUnauthorized }: { password: string; onUnauthorized: () => void }) {
  const queryClient = useQueryClient();
  const add = useServerFn(addVideo);
  const lookupTitle = useServerFn(fetchVideoTitle);
  const previewRef = useRef<HTMLVideoElement>(null);

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [captured, setCaptured] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [captureFailed, setCaptureFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsed = useMemo(() => parseVideoUrl(url), [url]);
  const titleRef = useRef(title);
  titleRef.current = title;

  // When a new link is pasted: fetch its title and build a thumbnail from the video.
  useEffect(() => {
    setCaptured(null);
    setCaptureFailed(false);
    if (!parsed) return;
    let cancelled = false;

    if ((parsed.type === "youtube" || parsed.type === "vimeo") && parsed.embedId && !titleRef.current) {
      lookupTitle({ data: { type: parsed.type, id: parsed.embedId } })
        .then((r) => {
          if (!cancelled && r.title && !titleRef.current) setTitle(r.title);
        })
        .catch(() => {});
    }
    if (parsed.type === "direct") {
      setCapturing(true);
      captureFrame(parsed.url)
        .then((img) => {
          if (!cancelled) setCaptured(img);
        })
        .catch(() => {
          if (!cancelled) setCaptureFailed(true);
        })
        .finally(() => {
          if (!cancelled) setCapturing(false);
        });
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed?.url]);

  const captureCurrent = async () => {
    if (!parsed || parsed.type !== "direct") return;
    setCapturing(true);
    try {
      const at = previewRef.current?.currentTime || 1.5;
      setCaptured(await captureFrame(parsed.url, at));
      setCaptureFailed(false);
    } catch {
      setCaptureFailed(true);
    } finally {
      setCapturing(false);
    }
  };

  const reset = () => {
    setUrl("");
    setTitle("");
    setDescription("");
    setCaptured(null);
    setCaptureFailed(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsed || !title.trim()) return;
    setSaving(true);
    try {
      await add({ data: { password, url: parsed.url, title, description, thumbnail: captured } });
      toast.success("ভিডিও যোগ হয়েছে");
      reset();
      await queryClient.invalidateQueries({ queryKey: ["videos"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "ভিডিও যোগ করা যায়নি";
      if (msg.includes("ভুল পাসওয়ার্ড")) onUnauthorized();
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const previewImage = captured ?? parsed?.thumbnailUrl ?? null;

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:p-7">
      <h2 className="text-lg font-bold">নতুন ভিডিও যোগ করুন</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        YouTube, Google Drive, Vimeo বা সরাসরি ভিডিও ফাইলের (.mp4) লিংক পেস্ট করুন।
      </p>

      <div className="mt-5 space-y-2">
        <Label htmlFor="video-url">ভিডিও লিংক</Label>
        <div className="relative">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="video-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="h-12 rounded-xl pl-10 text-base"
            inputMode="url"
          />
        </div>
        {url && !parsed && <p className="text-sm text-destructive">এটি সঠিক লিংক মনে হচ্ছে না।</p>}
        {parsed && <p className="text-sm text-success">✓ {SOURCE_LABELS[parsed.type]} লিংক পাওয়া গেছে</p>}
      </div>

      {parsed && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-sm font-medium">থাম্বনেইল (ভিডিও থেকে তৈরি)</span>
            <div className="relative aspect-video overflow-hidden rounded-xl bg-muted ring-1 ring-border">
              {previewImage ? (
                <img src={previewImage} alt="থাম্বনেইল" className="absolute inset-0 size-full object-cover" />
              ) : parsed.type === "direct" ? (
                <video
                  src={`${parsed.url}#t=1.5`}
                  preload="metadata"
                  muted
                  playsInline
                  className="absolute inset-0 size-full object-cover"
                />
              ) : null}
              {capturing && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                  <Loader2 className="size-6 animate-spin text-primary" />
                </div>
              )}
            </div>
            {parsed.type === "drive" && (
              <p className="text-xs text-muted-foreground">
                ড্রাইভের ফাইলটি "Anyone with the link" করে শেয়ার করা থাকতে হবে।
              </p>
            )}
            {captureFailed && (
              <p className="text-xs text-muted-foreground">
                এই লিংক থেকে ছবি তোলা গেল না — দর্শকরা ভিডিওর শুরুর দৃশ্যটাই থাম্বনেইল হিসেবে দেখবে।
              </p>
            )}
          </div>

          {parsed.type === "direct" && (
            <div className="space-y-2">
              <span className="text-sm font-medium">পছন্দের দৃশ্য বেছে নিন</span>
              <video
                ref={previewRef}
                src={parsed.url}
                controls
                muted
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-xl bg-muted ring-1 ring-border"
              />
              <Button type="button" variant="secondary" className="w-full" onClick={captureCurrent} disabled={capturing}>
                <Camera /> এই মুহূর্তের ছবি থাম্বনেইল করুন
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 space-y-2">
        <Label htmlFor="video-title">শিরোনাম</Label>
        <Input
          id="video-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="ভিডিওর নাম"
          maxLength={200}
          className="h-12 rounded-xl text-base"
        />
      </div>
      <div className="mt-4 space-y-2">
        <Label htmlFor="video-desc">বিবরণ (ঐচ্ছিক)</Label>
        <Textarea
          id="video-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={2000}
          className="rounded-xl text-base"
        />
      </div>

      <Button
        type="submit"
        variant="brand"
        size="xl"
        className="mt-6 w-full sm:w-auto"
        disabled={!parsed || !title.trim() || saving}
      >
        {saving ? <Loader2 className="animate-spin" /> : <Plus />} ভিডিও আপলোড করুন
      </Button>
    </form>
  );
}
