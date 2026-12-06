<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public video reads go through `createServerFn` in `src/lib/videos.functions.ts` with a publishable-key client, loaded via route loaders + TanStack Query; why: SSR-safe public data without exposing write access.
- Admin routes live under the managed client-only authenticated layout; all admin functions validate the authenticated user's database role and use their RLS-scoped client, never a shared password; why: direct URLs and browser state cannot grant admin access.
- Profiles are owner-only one-to-one rows created by an auth lifecycle trigger, while roles stay in user_roles and are assigned explicitly; why: personal data must not grant privileges or promote the first signup.
- Link parsing (YouTube / Vimeo / Google Drive / direct file) lives only in `src/lib/video-source.ts`; why: one place decides playback and thumbnail source.
- Thumbnails come from the video itself: provider thumbnails for embeds, a canvas-captured JPEG data URL stored in `videos.thumbnail_url` for direct files (public storage buckets are blocked in this workspace), falling back to a `<video>` first frame; why: no manual thumbnail uploads.
