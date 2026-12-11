/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // static HTML/CSS/JS into /out for InfinityFree htdocs/
  images: { unoptimized: true },
  trailingSlash: true,       // /room/ works on plain static hosting
};
export default nextConfig;
