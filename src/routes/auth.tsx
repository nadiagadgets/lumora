import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { SITE_NAME } from "@/lib/site";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: `এডমিন লগইন — ${SITE_NAME}` },
    { name: "description", content: `${SITE_NAME} এডমিন অ্যাকাউন্টে প্রবেশ` },
    { property: "og:title", content: `এডমিন লগইন — ${SITE_NAME}` },
    { property: "og:description", content: `${SITE_NAME} এডমিন অ্যাকাউন্টে প্রবেশ` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminLogin,
});