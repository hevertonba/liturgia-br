import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  FRIENDLY_SLUG_ALIASES,
  FRIENDLY_SLUGS,
  getBloggerPage,
  plainText,
} from "@/lib/blogger";
import "./blogger-page.css";

type Props = PageProps<"/[...slug]">;

export const instant = false;

export async function generateStaticParams() {
  return FRIENDLY_SLUGS.map((slug) => ({ slug: [slug] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (slug.length !== 1) return {};
  const legacySlug = FRIENDLY_SLUG_ALIASES[slug[0]] ?? slug[0];
  const page = await getBloggerPage(legacySlug);
  if (!page) return {};
  const description = plainText(page.html).slice(0, 160);
  return {
    title: page.title,
    description,
    alternates: {
      canonical: `/${slug[0]}`,
    },
  };
}

export default async function FriendlyBloggerPage({ params }: Props) {
  const { slug } = await params;
  if (slug.length !== 1) notFound();

  const legacySlug = FRIENDLY_SLUG_ALIASES[slug[0]] ?? slug[0];
  const page = await getBloggerPage(legacySlug);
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
