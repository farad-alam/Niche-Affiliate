import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Post from '@/components/templates/Post';
import { serverEnv } from '@/env/serverEnv';
import { getDocumentLink } from '@/lib/links';
import { client } from '@/lib/sanity/client/client';
import { sanityFetch } from '@/lib/sanity/client/live';
import { postPagesSlugs, postQuery } from '@/lib/sanity/queries/queries';
import { resolveOpenGraphImage, urlForImage } from '@/lib/sanity/client/utils';
import type { PostQueryResult } from '@/sanity.types';

type Props = {
  params: Promise<{ slug: string }>;
};

const loadData = async (props: Props): Promise<PostQueryResult> => {
  const { slug } = await props.params;

  const { data: post } = await sanityFetch({
    query: postQuery,
    params: { slug },
  });

  return post;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await loadData(props);

  if (!post) {
    return {};
  }

  // Fallback chain for meta title: seo.metaTitle → post.title
  const title = post.seo?.metaTitle || post.title;

  // Fallback chain for meta description: seo.metaDescription → metadata.description (AutoTent) → excerpt → generated
  const description =
    post.seo?.metaDescription ||
    post.metadata?.description ||
    post.excerpt ||
    `Read ${post.title} on our blog`;

  // Social image: seo.metaImage -> mainImage, cropped to 1200x630.
  // (The GROQ query does not expand the asset, so build the URL from the _ref.)
  const og = resolveOpenGraphImage(
    // biome-ignore lint/suspicious/noExplicitAny: Schema type mismatch
    (post.seo?.metaImage?.asset ? post.seo.metaImage : post.mainImage) as any,
    1200,
    630
  );
  const ogTitle = post.seo?.openGraph?.title || title;
  const ogDescription = post.seo?.openGraph?.description || description;
  // biome-ignore lint/suspicious/noExplicitAny: field added in the query
  const updatedAt = (post as any).updatedAt as string | undefined;

  return {
    title,
    description,
    alternates: {
      canonical: getDocumentLink(post, true),
    },
    openGraph: {
      type: 'article',
      url: getDocumentLink(post, true),
      title: ogTitle,
      description: ogDescription,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: updatedAt || post.publishedAt || undefined,
      authors: post.author?.name ? [post.author.name] : undefined,
      ...(og && { images: [{ ...og, alt: post.mainImage?.alt || post.title }] }),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      ...(og && { images: [og.url] }),
    },
  };
}

// Return a list of `params` to populate the [slug] dynamic segment
export async function generateStaticParams() {
  const slugs = await client.fetch<(string | null)[]>(postPagesSlugs, {
    limit: serverEnv.MAX_STATIC_PARAMS,
  });

  const staticParams = slugs
    ? slugs
        .filter((slug): slug is string => slug !== null)
        .map((slug) => ({ slug: slug }))
    : [];

  return [...staticParams];
}

export default async function PostPage(props: Props) {
  const post = await loadData(props);

  if (!post) {
    notFound();
  }

  // BlogPosting JSON-LD so Google can understand this page as an article
  // (byline, publish date, image) and qualify it for article-rich results.
  const postUrl = getDocumentLink(post, true);
  const siteUrl = new URL(postUrl).origin;
  const imageUrl = post.mainImage
    ? urlForImage(post.mainImage)?.width(1200).height(630).fit('crop').url()
    : undefined;
  // biome-ignore lint/suspicious/noExplicitAny: field added in the query
  const updatedAt = ((post as any).updatedAt as string | undefined) || post.publishedAt;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || undefined,
    image: imageUrl ? [imageUrl] : undefined,
    datePublished: post.publishedAt || undefined,
    dateModified: updatedAt || undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    ...(post.author?.name && {
      author: {
        '@type': 'Person',
        name: post.author.name,
        ...(post.author.slug && { url: `${siteUrl}/author/${post.author.slug}` }),
      },
    }),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: postUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO requires this
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO requires this
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Post post={post} />
    </>
  );
}
