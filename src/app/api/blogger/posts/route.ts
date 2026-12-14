export const revalidate = 3600;

export async function GET() {
  const url = "https://liturgia-br.blogspot.com/feeds/posts/summary?alt=json&max-results=12";
  try {
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error(`Blogger respondeu ${response.status}`);
    const data = await response.json();
    return Response.json(data, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ error: "Feed do Blogger indisponível" }, { status: 502 });
  }
}
