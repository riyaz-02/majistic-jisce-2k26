import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Enforce HTTPS for 1 year (production only — won't break localhost)
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  // Content Security Policy
  // Allows: self, Google OAuth, Razorpay SDK, Cloudflare Turnstile, Cloudinary images, YouTube embeds
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Scripts: self + Next.js inline + Razorpay + Cloudflare Turnstile
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://challenges.cloudflare.com",
      // Styles: self + inline (Tailwind generates inline styles)
      "style-src 'self' 'unsafe-inline'",
      // Images: self + data URIs + Google profile pics + Cloudinary + YouTube thumbnails + Placehold + NextAuth provider icons
      "img-src 'self' data: blob: https://lh3.googleusercontent.com https://res.cloudinary.com https://img.youtube.com https://i.ytimg.com https://placehold.co https://authjs.dev",
      // Media: Cloudinary-hosted background videos
      "media-src 'self' https://res.cloudinary.com blob:",
      // Fonts: self
      "font-src 'self'",
      // Frames: Razorpay payment modal + Cloudflare Turnstile widget + YouTube embeds
      "frame-src https://api.razorpay.com https://challenges.cloudflare.com https://accounts.google.com https://www.youtube.com https://www.youtube-nocookie.com",
      // Connections: self + Razorpay API + Cloudflare Turnstile verification
      "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://challenges.cloudflare.com",
      // Workers: none
      "worker-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  compress: true,
  poweredByHeader: false,

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      // Google user profile pictures (served after OAuth sign-in)
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Cloudinary images for archive and other media
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "placehold.co" },
      // Placeholder images
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "i.postimg.cc" },
    ],
    formats: ["image/avif", "image/webp"],
  },

  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
    ];
  },
};

export default nextConfig;
