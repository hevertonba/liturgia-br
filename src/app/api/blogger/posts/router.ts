
type BloggerEntry = {
  title?: { $t?: string };
  published?: { $t?: string };
  summary?: { $t?: string };
  content?: { $t?: string };
  link?: Array<{ rel?: string; href?: string }>;
  media$thumbnail?: { url?: string };
};

export async function GET() {
  const feedUrl =
    "https://liturgia-br.blogspot.com/feeds/posts/summary?alt=json&max-results=12";

  try {
    const response = await fetch(feedUrl, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error("Não foi possível consultar o Blogger.");
    }

    const data = await response.json();
    const entries: BloggerEntry[] = data.feed?.entry ?? [];

    const posts = entries.map((entry) => {
      const html = entry.summary?.$t ?? entry.content?.$t ?? "";
      const image =
        entry.media$thumbnail?.url ??
        html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ??
        null;

      const link = entry.link?.find(
        (item) => item.rel === "alternate"
      )?.href ?? null;

      return {
        title: entry.title?.$t ?? "Sem título",
        published: entry.published?.$t ?? null,
        image: image
          ? image.replace(/\/s72-c\//, "/w800-h500-c/")
          : null,
        excerpt: html
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 160),
        url: link,
      };
    });

    return Response.json({ posts });
  } catch {
    return Response.json(
      { posts: [], error: "Feed temporariamente indisponível." },
      { status: 502 }
    );
  }
}
