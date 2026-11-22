import { queryOptions } from "@tanstack/react-query";
import { getVideo, listVideos } from "./videos.functions";

export const videosQuery = () =>
  queryOptions({ queryKey: ["videos"], queryFn: () => listVideos(), staleTime: 30_000 });

export const videoQuery = (id: string) =>
  queryOptions({ queryKey: ["video", id], queryFn: () => getVideo({ data: { id } }), staleTime: 30_000 });
