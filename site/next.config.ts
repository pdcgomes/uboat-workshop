import type { NextConfig } from 'next';

// PREVIEW=1 writes plain files to out/, for looking at the site without a server.
const preview = process.env.PREVIEW === '1';

const config: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: __dirname },
  ...(preview ? { output: 'export', images: { unoptimized: true } } : { images: { qualities: [75, 85] } }),
};

export default config;
