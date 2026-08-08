import { httpRequest } from "../api/httpClient";
import type { NewsArticle } from "../store/types";

export interface NewsFeed {
  articles: NewsArticle[];
  team_names: Record<string, string>;
  league_name: string | null;
}

export async function fetchNewsFeed(): Promise<NewsFeed> {
  return httpRequest<NewsFeed>("/api/v1/news");
}
