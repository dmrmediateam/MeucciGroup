/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    /*
     * MLS photo CDNs. The feed serves one very large original per photo (often
     * 2700px wide) with no sized variants, so every listing image goes through
     * Next's optimizer to come back sized and in a modern format. Without this
     * a phone downloads a 2700px file to paint a 390px box.
     */
    remotePatterns: [
      { protocol: "https", hostname: "cdn.realtyfeed.com" },
      { protocol: "https", hostname: "dx41nk9nsacii.cloudfront.net" },
      { protocol: "https", hostname: "**.idxbroker.com" },
      { protocol: "https", hostname: "cdn.agentimagehosting.com" },
      // Sun Valley MLS photos (Spark Platform / FBS)
      { protocol: "https", hostname: "cdn.photos.sparkplatform.com" },
      { protocol: "https", hostname: "**.sparkplatform.com" },
      // FlexMLS image CDN: the same feed started serving some photos from here (Dec 2026)
      { protocol: "https", hostname: "**.flexmls.cloud" },
      // Demo placeholder listings (content/demoListings.ts); remove with them.
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    formats: ["image/avif", "image/webp"],
    // Next 16 requires the quality values used anywhere in the app
    qualities: [60, 70, 78, 82],
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
};

nextConfig.redirects = async () => [
  // One search page. /search was a stub form that only handed off to
  // /listings; old links and printed material still land in the right place.
  { source: "/search", destination: "/listings", permanent: true },
];

export default nextConfig;
