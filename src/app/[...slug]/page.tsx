import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caminhosPendentes, getBloggerPageByPath, plainText } from "@/lib/blogger";
import "./blogger-page.css";

// TRANSITÓRIO: exibe as páginas do Blogger ainda não convertidas (ver src/lib/blogger.ts).
type Props = PageProps<"/[...slug]">;

export const instant = false;

export async function generateStaticParams() {
  return caminhosPendentes()
    .filter((c) => c !== "/")
    .map((c) => ({ slug: c.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const caminho = `/${slug.join("/")}`;
  const page = await getBloggerPageByPath(caminho);
  if (!page) return {};
  return {
    title: page.title,
    description: plainText(page.html).slice(0, 160),
    alternates: { canonical: caminho },
  };
}

export default async function FriendlyBloggerPage({ params }: Props) {
  const { slug } = await params;
  const page = await getBloggerPageByPath(`/${slug.join("/")}`);
  if (!page) notFound();

  return (
    <main className="blogger-page">
      <div className="blogger-page__shell">
        <div
          className="blogger-page__content"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </div>
    </main>
  );
}
