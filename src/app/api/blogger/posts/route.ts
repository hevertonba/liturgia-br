
export async function GET() {
  const url =
    "https://liturgia-br.blogspot.com/feeds/posts/summary?alt=json&max-results=12";

  try {
    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Blogger respondeu ${response.status}`);
    }

    const data = await response.json();

    return Response.json(data);
  } catch {
    return Response.json(
      { error: "Feed do Blogger temporariamente indisponível." },
      { status: 502 }
    );
  }
}
