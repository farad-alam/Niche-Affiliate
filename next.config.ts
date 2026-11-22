import bundleAnalyzer from '@next/bundle-analyzer';
import type { NextConfig } from 'next';

// Site-specific 301s for merged duplicate articles on pethygienelab.com.
// Scoped by host so other sites built from this repo are not affected.
const PETHYGIENELAB_MERGED_POSTS: [string, string][] = [
  ['can-dog-shampoo-be-used-on-cats', 'can-you-use-dog-shampoo-on-cats'],
  ['is-dog-shampoo-safe-for-cats', 'can-you-use-dog-shampoo-on-cats'],
  ['can-i-wash-my-dog-with-baby-shampoo', 'can-i-use-baby-shampoo-on-my-dog'],
  ['how-to-bathe-a-dog', 'how-to-give-a-dog-a-bath'],
  ['how-do-you-clean-wee-off-a-mattress', 'how-to-get-pee-out-of-a-mattress'],
  ['how-to-wash-cat-pee-out-of-clothes', 'how-to-get-cat-pee-smell-out-of-clothes'],
  ['why-is-cat-pee-so-strong', 'why-does-cat-pee-smell-so-bad'],
  ['ammonia-smell-cat-urine-dangerous', 'does-cat-pee-have-ammonia'],
  ['my-dog-smells-like-something-dead', 'my-dog-smells-like-death'],
  ['metallic-smell-dog', 'dog-smells-like-iron'],
  ['why-does-my-dog-smell-like-metal', 'dog-smells-like-iron'],
  ['how-to-get-dog-smell-out-of-carpet', 'how-to-get-pet-odor-out-of-carpet'],
];

const nextConfig: NextConfig = {
  async redirects() {
    return PETHYGIENELAB_MERGED_POSTS.flatMap(([from, to]) =>
      ['www.pethygienelab.com', 'pethygienelab.com'].map((host) => ({
        source: `/blog/${from}`,
        has: [{ type: 'host' as const, value: host }],
        destination: `https://www.pethygienelab.com/blog/${to}`,
        permanent: true,
      }))
    );
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
};

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default withBundleAnalyzer(nextConfig);
